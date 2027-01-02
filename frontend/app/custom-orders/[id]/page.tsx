import { redirect } from "next/navigation";

export default async function CustomOrderDetailsRedirect({ params }: { params: { id: string } }) {
  redirect(`/orders/${params.id}`);
}

