import { DatasetDetailPage } from "@/features/catalog";
import { getCatalogApiUrl } from "@/shared/constants";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ datasetId: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { datasetId, locale } = await params;
  const dataset = await getDataset(datasetId, locale);

  if (!dataset) {
    return {
      title: "Dataset Not Found",
    };
  }

  return {
    title: `${dataset.name} - Data Catalog`,
  };
}

async function getDataset(id: string, locale: string) {
  const catalogApiUrl = getCatalogApiUrl();

  const response = await fetch(`${catalogApiUrl}/api/v1/datasets/${id}`, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error("Failed to fetch dataset");
  }

  const data = await response.json();

  // Return null for inactive datasets (will trigger 404)
  if (!data.is_active) {
    return null;
  }

  // Transform TranslatableString fields to localized strings
  return {
    ...data,
    name: typeof data.name === 'object' ? (data.name[locale] || data.name.en) : data.name,
    description: typeof data.description === 'object' ? (data.description[locale] || data.description.en) : data.description,
    operator: {
      ...data.operator,
      name: typeof data.operator.name === 'object' ? (data.operator.name[locale] || data.operator.name.en) : data.operator.name,
      region: typeof data.operator.region === 'object' ? (data.operator.region[locale] || data.operator.region.en) : data.operator.region,
    },
  };
}

export default async function DatasetDetail({ params }: Props) {
  const { datasetId, locale } = await params;
  const dataset = await getDataset(datasetId, locale);

  if (!dataset) {
    notFound();
  }

  return <DatasetDetailPage dataset={dataset} />;
}
