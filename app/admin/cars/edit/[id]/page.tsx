import CarFormClient from "@/app/admin/components/CarFormClient";

interface EditCarPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCarPage({ params }: EditCarPageProps) {
  const { id } = await params;
  return <CarFormClient carId={id} />;
}
