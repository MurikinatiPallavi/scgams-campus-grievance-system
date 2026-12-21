from django import forms
from .models import Complaint


class ComplaintForm(forms.ModelForm):
    class Meta:
        model = Complaint
        fields = ["department", "category", "priority", "description"]
        widgets = {
            "priority": forms.RadioSelect,
            "description": forms.Textarea(attrs={
                "rows": 6,
                "maxlength": 1000,
                "placeholder": "Example: The fan in Room 204, Block B, second floor, has not worked for a week.",
            }),
        }
        labels = {"description": "What is the problem?"}

    def clean_description(self):
        text = self.cleaned_data["description"].strip()
        if len(text) < 10:
            raise forms.ValidationError("Add a little more detail (at least 10 characters).")
        if len(text) > 1000:
            raise forms.ValidationError("Keep it under 1000 characters.")
        return text