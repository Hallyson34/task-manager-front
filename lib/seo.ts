// lib/seo.ts - Configuração de SEO
import { Metadata } from 'next'

interface SEOParams {
  title: string
  description: string
  keywords?: string[]
  image?: string
  url?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
}

export function generateSEO({
  title,
  description,
  keywords = [],
  image = '/images/og-default.jpg',
  url = '',
  type = 'website',
  publishedTime,
  modifiedTime,
}: SEOParams): Metadata {
  const siteName = 'AutoVendas MS' // Seu nome aqui
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://seusite.com.br'
  const fullUrl = `${siteUrl}${url}`
  const fullImage = image.startsWith('http') ? image : `${siteUrl}${image}`
  
  // Adiciona keywords padrão
  const allKeywords = [
    ...keywords,
    'carros usados',
    'carros seminovos',
    'motos usadas',
    'campo grande ms',
    'mato grosso do sul',
    'veículos',
  ]
  
  return {
    title: `${title} | ${siteName}`,
    description,
    keywords: allKeywords.join(', '),
    
    // Open Graph (Facebook, WhatsApp, LinkedIn)
    openGraph: {
      type,
      title,
      description,
      url: fullUrl,
      siteName,
      images: [
        {
          url: fullImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: 'pt_BR',
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    
    // Twitter Card
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [fullImage],
      creator: '@seutwitter', // Seu Twitter
    },
    
    // Canonical URL (evita conteúdo duplicado)
    alternates: {
      canonical: fullUrl,
    },
    
    // Robots
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    
    // Verificação do Google
    verification: {
      google: 'seu-codigo-de-verificacao', // Adicionar depois
    },
  }
}

// Helper para gerar slug SEO-friendly
export function generateSlug(brand: string, model: string, year: number, color?: string): string {
  const parts = [brand, model, year.toString()]
  if (color) parts.push(color)
  
  return parts
    .join('-')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function withNumericSlugSuffix(baseSlug: string, suffix: number): string {
  const numeric = String(suffix).replace(/\D/g, "").slice(-4).padStart(4, "0");
  return `${baseSlug}-${numeric}`;
}

export function randomFourDigitSuffix(): number {
  return Math.floor(1000 + Math.random() * 9000);
}

// Exemplo: "Honda Civic 2020 Preto" → "honda-civic-2020-preto"

// Helper para gerar structured data (JSON-LD)
export function generateVehicleStructuredData(vehicle: {
  name: string
  brand: string
  model: string
  year: number
  price: number
  mileage?: number | null
  fuelType: string
  color: string
  image: string
  url: string
  description?: string
}) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    'name': vehicle.name,
    'brand': {
      '@type': 'Brand',
      'name': vehicle.brand,
    },
    'model': vehicle.model,
    'vehicleModelDate': vehicle.year.toString(),
    'fuelType': vehicle.fuelType,
    'color': vehicle.color,
    'image': vehicle.image,
    'offers': {
      '@type': 'Offer',
      'price': vehicle.price,
      'priceCurrency': 'BRL',
      'availability': 'https://schema.org/InStock',
      'url': vehicle.url,
    },
    'description': vehicle.description,
  }
  if (vehicle.mileage != null && vehicle.mileage >= 0) {
    data.mileageFromOdometer = {
      '@type': 'QuantitativeValue',
      value: vehicle.mileage,
      unitCode: 'KMT',
    }
  }
  return data
}

// Helper para breadcrumb structured data
export function generateBreadcrumbStructuredData(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': items.map((item, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': item.name,
      'item': item.url,
    })),
  }
}

// Helper para organization structured data
export function generateOrganizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutomotiveBusiness',
    'name': 'AutoVendas MS',
    'description': 'Venda de carros e motos usados e seminovos em Campo Grande - MS',
    'url': process.env.NEXT_PUBLIC_SITE_URL,
    'logo': `${process.env.NEXT_PUBLIC_SITE_URL}/images/logo.png`,
    'image': `${process.env.NEXT_PUBLIC_SITE_URL}/images/og-default.jpg`,
    'telephone': '+55 67 99999-9999',
    'email': 'contato@autovendasms.com.br',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': 'Rua Exemplo, 123',
      'addressLocality': 'Campo Grande',
      'addressRegion': 'MS',
      'postalCode': '79000-000',
      'addressCountry': 'BR',
    },
    'geo': {
      '@type': 'GeoCoordinates',
      'latitude': -20.4697,
      'longitude': -54.6201,
    },
    'openingHours': 'Mo-Fr 08:00-18:00, Sa 08:00-12:00',
    'priceRange': 'R$ 10.000 - R$ 200.000',
    'sameAs': [
      'https://facebook.com/autovendasms',
      'https://instagram.com/autovendasms',
    ],
  }
}
