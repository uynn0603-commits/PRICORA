import type { Metadata } from "next";
import { FillForm } from "./FillForm";

export const metadata: Metadata = {
  title: "Điền thiệp · PICORA",
  robots: { index: false, follow: false },
};

export default async function InvitationFillPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <FillForm token={token} />;
}
