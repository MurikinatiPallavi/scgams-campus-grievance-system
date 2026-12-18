import hashlib
import logging
import secrets
import time

from django.conf import settings
from django.core.mail import send_mail
from django.shortcuts import redirect, render

from complaints.models import Complaint
from .models import Student

logger = logging.getLogger(__name__)

OTP_VALID_SECONDS = 300   # 5 minutes
MAX_ATTEMPTS = 3


def _hash(value):
    return hashlib.sha256(value.encode()).hexdigest()


def home_view(request):
    total = Complaint.objects.count()
    resolved = Complaint.objects.filter(status="Resolved").count()
    open_count = Complaint.objects.exclude(status__in=["Resolved", "Rejected"]).count()
    recent = Complaint.objects.filter(status="Resolved").order_by("-id")[:5]
    return render(request, "accounts/home.html", {
        "total": total,
        "resolved": resolved,
        "open_count": open_count,
        "recent": recent,
    })


def login_view(request):
    if request.method == "POST":
        roll_no = request.POST.get("roll_no", "").strip().upper()
        student = Student.objects.filter(roll_no=roll_no).first()
        request.session.flush()  # start from a clean session

        if student:
            otp = f"{secrets.randbelow(1_000_000):06d}"
            request.session["otp_hash"] = _hash(otp)
            request.session["otp_expires"] = time.time() + OTP_VALID_SECONDS
            request.session["otp_attempts"] = 0
            try:
                send_mail(
                    subject="Your SCGAMS verification code",
                    message=f"Your code is {otp}. It is valid for 5 minutes.",
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[student.email],
                )
            except Exception:
                # Log it, but show the same page, so a failure cannot reveal
                # which roll numbers exist.
                logger.exception("Could not send the OTP email")
        # Same response whether or not the roll number exists.
        return redirect("verify")

    return render(request, "accounts/login.html")


def verify_view(request):
    error = None
    if request.method == "POST":
        otp_hash = request.session.get("otp_hash")
        expires = request.session.get("otp_expires", 0)
        attempts = request.session.get("otp_attempts", 0)
        entered = request.POST.get("otp", "").strip()

        if not otp_hash or time.time() > expires or attempts >= MAX_ATTEMPTS:
            request.session.flush()
            error = "Code expired or too many attempts. Please start again."
        elif secrets.compare_digest(_hash(entered), otp_hash):
            request.session.flush()             # new session, roll number is gone
            request.session["verified"] = True  # only this flag is kept
            return redirect("verified")
        else:
            request.session["otp_attempts"] = attempts + 1
            error = "Invalid code."

    return render(request, "accounts/verify.html", {"error": error})


def verified_view(request):
    if not request.session.get("verified"):
        return redirect("login")
    return render(request, "accounts/verified.html")