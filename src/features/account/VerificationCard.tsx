// ---------------------------------------------------------------------
// The licence check. Customers send the document type and number and
// photos (or a PDF) of the document. Flux staff see it in the admin
// panel and approve or reject it; until then it is "being checked".
//
//   not checked / not accepted -> the form to send it
//   being checked              -> a note, and room to add missing photos
//   checked                    -> done
// ---------------------------------------------------------------------
import { useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Formik } from "formik";
import { Form } from "@/components/form/Form";
import * as Yup from "yup";
import { toast } from "sonner";
import { BadgeCheckIcon, CircleAlertIcon, FileIcon, HourglassIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectField, TextField } from "@/components/form/FormFields";
import { SubmitButton } from "@/components/form/SubmitButton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { getErrorMessage } from "@/lib/siteErrors";
import {
  ALLOWED_FILE_TYPES,
  MAX_FILES,
  submitVerification,
  uploadVerificationFile,
} from "@/services/accountService";
import type { DocumentType, Profile } from "@/types/site";
import { useAccountActions } from "./useAccountActions";
import { DOCUMENT_TYPE_CHOICES, DOCUMENT_TYPE_LABELS, hasLicenceDetails, verificationSummary } from "./verificationText";

interface VerificationCardProps {
  profile: Profile;
}

export function VerificationCard({ profile }: VerificationCardProps) {
  const summary = verificationSummary(profile);
  const latest = profile.latest_verification;

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          Licence check
          <StatusBadge value={profile.verification_status} label={summary.label} />
        </CardTitle>
        <CardDescription>{summary.text}</CardDescription>
      </CardHeader>
      <CardContent>
        <VerificationBody profile={profile} latestFileCount={latest?.file_count ?? 0} />
      </CardContent>
    </Card>
  );
}

function VerificationBody({ profile, latestFileCount }: { profile: Profile; latestFileCount: number }) {
  const latest = profile.latest_verification;

  if (profile.verification_status === "verified") {
    let checkedOn = "";
    if (latest !== null && latest.reviewed_at !== null) {
      checkedOn = ` on ${formatDateTime(latest.reviewed_at)}`;
    }
    return (
      <p className="flex items-start gap-2 text-sm">
        <BadgeCheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-300" />
        Checked{checkedOn}. You don't need to do anything else.
      </p>
    );
  }

  if (profile.verification_status === "pending" && latest !== null && latest.status === "pending") {
    let filesText = `${latestFileCount} files`;
    if (latestFileCount === 1) {
      filesText = "1 file";
    }
    return (
      <div className="flex flex-col gap-4 text-sm">
        <p className="flex items-start gap-2">
          <HourglassIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-300" />
          Sent {formatDateTime(latest.created_at)}: {DOCUMENT_TYPE_LABELS[latest.document_type]}, with{" "}
          {filesText}.
        </p>
        {latestFileCount < MAX_FILES && (
          <AddFilesForm
            customerId={profile.id}
            requestId={latest.id}
            roomFor={MAX_FILES - latestFileCount}
            isOnHold={profile.status === "suspended"}
            missingFiles={latestFileCount === 0}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {profile.verification_status === "rejected" && latest !== null && latest.rejection_reason !== null && (
        <p className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Why: {latest.rejection_reason}
        </p>
      )}
      {!hasLicenceDetails(profile) && (
        <p className="text-sm text-muted-foreground">
          Tip: fill in your licence number, expiry and date of birth too. You need them to book.
        </p>
      )}
      <SendVerificationForm profile={profile} />
    </div>
  );
}

// ---------------------------------------------------------------------
// Choosing files
// ---------------------------------------------------------------------

interface FilePickerProps {
  files: File[];
  onChange: (files: File[]) => void;
  max: number;
  disabled: boolean;
}

function FilePicker({ files, onChange, max, disabled }: FilePickerProps) {
  const [problem, setProblem] = useState("");

  function handlePick(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    // Let the same file be picked again after removing it.
    event.target.value = "";
    const allowed = picked.filter((file) => ALLOWED_FILE_TYPES.includes(file.type));
    if (allowed.length < picked.length) {
      setProblem("Only photos (JPG, PNG, WEBP, HEIC) and PDFs can be sent.");
    } else {
      setProblem("");
    }
    onChange([...files, ...allowed].slice(0, max));
  }

  function remove(index: number) {
    onChange(files.filter((_, fileIndex) => fileIndex !== index));
  }

  // Screen readers read the hint, and the problem when there is one.
  let describedBy = "verification-files-help";
  if (problem !== "") {
    describedBy = "verification-files-help verification-files-problem";
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="verification-files">Photos of the document</Label>
      <Input
        id="verification-files"
        type="file"
        multiple
        accept={ALLOWED_FILE_TYPES.join(",")}
        disabled={disabled || files.length >= max}
        onChange={handlePick}
        aria-describedby={describedBy}
        aria-invalid={problem !== ""}
      />
      <p id="verification-files-help" className="text-xs text-muted-foreground">
        Front and back, clear and readable. Up to {max} files, 10 MB each.
      </p>
      {problem !== "" && (
        <p id="verification-files-problem" role="alert" className="text-xs text-destructive">
          {problem}
        </p>
      )}
      {files.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1.5 text-sm">
              <FileIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Remove ${file.name}`}
                onClick={() => remove(index)}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Uploads the files one by one and returns the ones that failed (each
// failure is also shown as a message), so they can be tried again.
async function uploadAll(customerId: string, requestId: string, files: File[]): Promise<File[]> {
  const failed: File[] = [];
  for (const file of files) {
    try {
      await uploadVerificationFile(customerId, requestId, file);
    } catch (error) {
      failed.push(file);
      toast.error(getErrorMessage(error));
    }
  }
  return failed;
}

// ---------------------------------------------------------------------
// Sending a new request
// ---------------------------------------------------------------------

interface SendValues {
  documentType: DocumentType;
  documentNumber: string;
}

const sendSchema = Yup.object({
  documentType: Yup.string().required("Pick the document"),
  documentNumber: Yup.string().trim().min(3, "Enter the number on the document").max(40, "That is too long").required("Enter the number on the document"),
});

function SendVerificationForm({ profile }: { profile: Profile }) {
  const { handleError, refreshProfile } = useAccountActions();
  const [files, setFiles] = useState<File[]>([]);
  const isOnHold = profile.status === "suspended";

  async function handleSubmit(values: SendValues) {
    if (files.length === 0) {
      toast.error("Add at least one photo of the document.");
      return;
    }
    let requestId = "";
    try {
      requestId = await submitVerification(values.documentType, values.documentNumber.trim());
    } catch (error) {
      handleError(error);
      return;
    }
    const failed = await uploadAll(profile.id, requestId, files);
    if (failed.length === 0) {
      toast.success("Sent. We'll check it soon and let you know.");
    } else {
      // The request was made, so the page now shows "add photos" for it.
      toast.info("Your request was sent. Add the photos that didn't upload below.");
    }
    setFiles([]);
    await refreshProfile();
  }

  let startNumber = "";
  if (profile.licence_number !== null) {
    startNumber = profile.licence_number;
  }

  return (
    <Formik
      initialValues={{ documentType: "driving_license" as DocumentType, documentNumber: startNumber }}
      validationSchema={sendSchema}
      onSubmit={handleSubmit}
      // Fill in the licence number as soon as it is saved in "Your details".
      enableReinitialize
    >
      {(formik) => (
        <Form className="flex flex-col gap-5">
          <SelectField name="documentType" label="Document" options={DOCUMENT_TYPE_CHOICES} disabled={isOnHold} />
          <TextField
            name="documentNumber"
            label="Document number"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            autoCorrect="off"
            required
            disabled={isOnHold}
          />
          <FilePicker files={files} onChange={setFiles} max={MAX_FILES} disabled={isOnHold} />
          <p className="text-sm text-muted-foreground">
            Only Flux staff who check licences can open these files. Read how we use them in our{" "}
            <Link to="/legal/privacy" className="text-foreground underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
          <SubmitButton busy={formik.isSubmitting} busyLabel="Sending..." disabled={isOnHold} className="self-start">
            Send for checking
          </SubmitButton>
        </Form>
      )}
    </Formik>
  );
}

// ---------------------------------------------------------------------
// Adding files to a request that is waiting
// ---------------------------------------------------------------------

interface AddFilesFormProps {
  customerId: string;
  requestId: string;
  roomFor: number;
  isOnHold: boolean;
  missingFiles: boolean;
}

function AddFilesForm({ customerId, requestId, roomFor, isOnHold, missingFiles }: AddFilesFormProps) {
  const { refreshProfile } = useAccountActions();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  async function handleAdd() {
    setBusy(true);
    const failed = await uploadAll(customerId, requestId, files);
    if (failed.length < files.length) {
      toast.success("Added. We'll check them with your request.");
    }
    // Keep the ones that failed in the list so they can be tried again.
    setFiles(failed);
    setBusy(false);
    await refreshProfile();
  }

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      {missingFiles && (
        <p className="text-destructive">
          We didn't get any photos with your request. Add them so we can check it.
        </p>
      )}
      <FilePicker files={files} onChange={setFiles} max={roomFor} disabled={isOnHold || busy} />
      <Button
        type="button"
        variant="secondary"
        className="self-start"
        disabled={files.length === 0 || busy || isOnHold}
        onClick={() => void handleAdd()}
      >
        Add files
      </Button>
    </div>
  );
}
