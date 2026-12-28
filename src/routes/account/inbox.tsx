// ---------------------------------------------------------------------
// Messages from Flux: notices sent to every customer, or to this
// customer alone, from the admin panel's Notifications page, and the
// messages sent when staff confirm or cancel a booking (those link to
// the booking). Opening this page marks them all as read.
// ---------------------------------------------------------------------
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageTitle } from "@/lib/pageTitle";
import { ArrowRightIcon, MailIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ErrorPanel } from "@/components/shared/ErrorPanel";
import { LoadingCards } from "@/components/shared/LoadingCards";
import { PageTitle } from "@/components/shared/PageTitle";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/siteErrors";
import { fetchMyInbox, markInboxRead } from "@/services/helpService";
import { useAppDispatch } from "@/store/hooks";
import { setNewMessages } from "@/store/slices/authSlice";
import type { InboxMessage } from "@/types/site";

export const Route = createFileRoute("/account/inbox")({
  head: () => pageTitle("Messages"),
  component: InboxPage,
});

function InboxPage() {
  const dispatch = useAppDispatch();
  const [messages, setMessages] = useState<InboxMessage[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const found = await fetchMyInbox();
        if (cancelled) {
          return;
        }
        // Show which ones are new this time, then mark them all read.
        setMessages(found);
        setLoadError("");
        if (found.some((message) => message.is_new)) {
          await markInboxRead();
          dispatch(setNewMessages(0));
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(getErrorMessage(error));
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [attempt, dispatch]);

  return (
    <>
      <PageTitle title="Messages" description="Updates on your bookings, and news from Flux." />
      <MessageList messages={messages} loadError={loadError} onRetry={() => setAttempt(attempt + 1)} />
    </>
  );
}

interface MessageListProps {
  messages: InboxMessage[] | null;
  loadError: string;
  onRetry: () => void;
}

function MessageList({ messages, loadError, onRetry }: MessageListProps) {
  if (loadError !== "") {
    return <ErrorPanel message={loadError} onRetry={onRetry} />;
  }
  if (messages === null) {
    return <LoadingCards count={3} className="h-28" />;
  }
  if (messages.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MailIcon />
          </EmptyMedia>
          <EmptyTitle>No messages</EmptyTitle>
          <EmptyDescription>Messages from Flux show up here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {messages.map((message) => (
        <Card key={message.id}>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {message.title}
              {message.is_new && <Badge>New</Badge>}
            </CardTitle>
            <CardDescription>{formatDateTime(message.sent_at)}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-start gap-4">
            <p className="text-sm whitespace-pre-line">{message.body}</p>
            {message.booking_id && (
              <Button
                variant="outline"
                size="sm"
                render={
                  <Link
                    to="/account/bookings/$bookingId"
                    params={{ bookingId: message.booking_id }}
                  />
                }
                nativeButton={false}
              >
                View booking
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
