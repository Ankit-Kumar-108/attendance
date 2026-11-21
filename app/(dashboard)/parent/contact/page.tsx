"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { MessageSquare, Phone, Mail, Send, Calendar, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ParentContactTGPage() {
  const [meetingType, setMeetingType] = useState("PHONE");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message) return;
    setIsSent(true);
    toast.success("Counseling request forwarded to Dr. Rajesh Kulkarni (TG)! He will contact you shortly.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contact Assigned Teacher Guardian (TG)"
        description="Direct communication channel with your ward's mentor: Dr. Rajesh Kulkarni"
      />

      <div className="grid gap-6 md:grid-cols-3">
        {/* Contact Info Card */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Faculty Contact</h2>
              <p className="text-[11px] text-muted-foreground">Office Visiting Hours</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-muted-foreground block">Teacher Guardian:</span>
              <span className="font-bold text-foreground text-sm">Dr. Rajesh Kulkarni</span>
              <span className="text-muted-foreground block text-[11px]">Associate Professor</span>
            </div>

            <div>
              <span className="text-muted-foreground block">Visiting Hours:</span>
              <span className="font-semibold text-foreground">Monday - Friday (03:30 PM - 05:00 PM)</span>
            </div>

            <div>
              <span className="text-muted-foreground block">Cabin Location:</span>
              <span className="font-semibold text-foreground">Faculty Room 304, 3rd Floor</span>
            </div>

            <div>
              <span className="text-muted-foreground block">Office Phone:</span>
              <a href="tel:+919876543212" className="font-mono text-primary font-bold hover:underline">
                +91 98765 43212
              </a>
            </div>
          </div>
        </div>

        {/* Message / Meeting Form */}
        <div className="md:col-span-2 rounded-2xl border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b pb-3">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold">Request Counseling or Send Message</h2>
          </div>

          {isSent ? (
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10 text-green-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-sm font-bold text-foreground">Message Dispatched Successfully</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Dr. Kulkarni has received your inquiry and will respond via phone call or the parent portal within 24 hours.
              </p>
              <Button size="sm" variant="outline" onClick={() => setIsSent(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-muted-foreground mb-1">
                  Type of Interaction Preferred
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="xs"
                    variant={meetingType === "PHONE" ? "default" : "outline"}
                    onClick={() => setMeetingType("PHONE")}
                  >
                    Phone Consultation
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant={meetingType === "IN_PERSON" ? "default" : "outline"}
                    onClick={() => setMeetingType("IN_PERSON")}
                  >
                    In-Person Campus Meeting
                  </Button>
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-muted-foreground mb-1">
                  Preferred Date (Optional)
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-muted-foreground mb-1">
                  Your Question / Concerns Regarding Attendance or Academics
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Inquiring about Rahul's medical leave submission and practical attendance status..."
                  className="w-full rounded-lg border bg-background p-3 text-xs leading-relaxed"
                  required
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" size="sm">
                  <Send className="mr-2 h-4 w-4" /> Submit Inquiry to TG
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
