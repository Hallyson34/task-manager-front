import MotorcycleFormClient from "@/app/admin/components/MotorcycleFormClient";

interface EditMotorcyclePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMotorcyclePage({ params }: EditMotorcyclePageProps) {
  const { id } = await params;
  return <MotorcycleFormClient motorcycleId={id} />;
}
