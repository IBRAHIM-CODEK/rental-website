// ---------------------------------------------------------------------
// The narrow card the sign-in, sign-up and welcome pages sit in.
// ---------------------------------------------------------------------
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePageEntrance } from "@/lib/usePageEntrance";

interface AuthCardProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, description, children }: AuthCardProps) {
  // The card rises in once when the page opens (only with motion on).
  const scope = usePageEntrance<HTMLDivElement>("[data-slot=card]");

  return (
    <div ref={scope} className="mx-auto flex w-full max-w-md flex-col py-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          {description !== undefined && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
