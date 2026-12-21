import hashlib
import secrets
import uuid

from django.shortcuts import redirect, render

from .forms import ComplaintForm
from .models import Complaint

STEPS = ["Submitted", "Assigned", "In Progress", "Resolved"]


def hash_token(token):
    return hashlib.sha256(token.encode()).hexdigest()


def build_steps(status):
    """Return the progress steps for the tracking page, or None if rejected."""
    if status == "Rejected":
        return None
    current = STEPS.index(status) if status in STEPS else 0
    steps = []
    for i, name in enumerate(STEPS):
        if i < current:
            state = "done"
        elif i == current:
            state = "done" if status == "Resolved" else "current"
        else:
            state = "todo"
        steps.append({"name": name, "state": state})
    return steps


def submit_complaint(request):
    # Only verified students can submit.
    if not request.session.get("verified"):
        return redirect("login")

    if request.method == "POST":
        form = ComplaintForm(request.POST)
        if form.is_valid():
            token = secrets.token_urlsafe(32)          # random, not linked to anyone
            complaint = form.save(commit=False)
            complaint.token_hash = hash_token(token)   # store only the hash
            complaint.save()
            request.session.flush()                    # verification is used up
            return render(request, "complaints/submitted.html", {
                "complaint_id": complaint.complaint_id,
                "token": token,                        # shown once, never saved
            })
    else:
        form = ComplaintForm()

    return render(request, "complaints/submit.html", {"form": form})


def track_complaint(request):
    result = None
    error = None

    if request.method == "POST":
        raw_id = request.POST.get("complaint_id", "").strip()
        token = request.POST.get("token", "").strip()

        complaint = None
        try:
            complaint = Complaint.objects.filter(complaint_id=uuid.UUID(raw_id)).first()
        except ValueError:
            pass  # not a valid ID format

        if complaint and secrets.compare_digest(hash_token(token), complaint.token_hash):
            result = complaint
        else:
            error = "Invalid complaint ID or token."   # same message for every failure

    steps = build_steps(result.status) if result else None
    return render(request, "complaints/track.html", {
        "result": result, "error": error, "steps": steps,
    })