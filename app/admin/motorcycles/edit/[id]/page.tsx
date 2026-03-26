import MotorcycleForm from "@/app/admin/components/MotorcycleForm";

interface EditMotorcyclePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMotorcyclePage({ params }: EditMotorcyclePageProps) {
  const { id } = await params;
  return <MotorcycleForm motorcycleId={id} />;
}
