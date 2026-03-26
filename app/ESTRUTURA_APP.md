# Estrutura da pasta `app`

Visão geral da organização do projeto Next.js (App Router).

---

## Raiz

```
app/
├── globals.css          # Estilos globais
├── layout.tsx            # Layout raiz da aplicação
├── page.tsx             # Página inicial (/)
└── middleware.ts        # Middleware (auth, etc.)
```

---

## Admin (`/admin`)

Área restrita: dashboard, carros, motos, analytics.

```
app/admin/
├── layout.tsx           # Layout do admin (sidebar, etc.)
├── page.tsx             # Redirecionamento ou landing do admin
├── dashboard/
│   └── page.tsx         # /admin/dashboard
├── analytics/
│   └── page.tsx         # /admin/analytics
├── cars/
│   ├── page.tsx         # Listagem /admin/cars
│   ├── new/
│   │   └── page.tsx     # Novo carro /admin/cars/new
│   └── edit/
│       └── [id]/
│           └── page.tsx # Editar /admin/cars/edit/:id
├── motorcycles/
│   ├── page.tsx         # Listagem /admin/motorcycles
│   ├── new/
│   │   └── page.tsx     # Nova moto /admin/motorcycles/new
│   └── edit/
│       └── [id]/
│           └── page.tsx # Editar /admin/motorcycles/edit/:id
└── components/
    ├── CarForm.tsx
    ├── MotorcycleForm.tsx
    ├── VehicleCardAdmin.tsx
    └── car-form/
        ├── index.ts
        └── BrandModelSelect.tsx
```

---

## API Routes (`/api`)

Endpoints da aplicação.

```
app/api/
├── auth/
│   ├── login/route.ts
│   ├── logout/route.ts
│   ├── me/route.ts
│   ├── signup/route.ts
│   ├── reset-password/route.ts
│   └── update-password/route.ts
├── cars/
│   ├── route.ts              # GET lista, POST cria
│   ├── models/route.ts        # GET/POST marcas e modelos (model-cars.json)
│   └── [id]/
│       ├── route.ts          # GET, PATCH, DELETE por id
│       ├── sold/route.ts     # Marcar como vendido
│       └── route-example.ts
├── motorcycles/
│   ├── route.ts
│   └── [id]/route.ts
├── users/
│   └── route.ts
├── sales/
│   └── route.ts
├── analytics/
│   ├── pageview/route.ts
│   └── vehicle-view/route.ts
├── error-logs/
│   ├── route.ts
│   └── [id]/route.ts
└── logs/
    └── error/route.ts
```

---

## Componentes (`/components`)

Componentes reutilizáveis e seções da página pública.

```
app/components/
├── index.ts
├── Providers.tsx
├── ui/                    # Componentes de interface
│   ├── index.ts
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   ├── Checkbox.tsx
│   ├── Label.tsx
│   ├── TextArea.tsx
│   ├── Dialog.tsx
│   ├── SearchableSelect.tsx
│   ├── VehicleCard.tsx
│   ├── FeatureCard.tsx
│   ├── CarouselControls.tsx
│   ├── SectionTitle.tsx
│   ├── ScrollIndicator.tsx
│   ├── Logo.tsx
│   └── InstagramEmbed.tsx
└── sections/              # Seções da landing (home)
    ├── index.ts
    ├── Header.tsx
    ├── Home.tsx
    ├── Features.tsx
    ├── CarsSection.tsx
    ├── MotorcyclesSection.tsx
    ├── Location.tsx
    ├── Contact.tsx
    └── Footer.tsx
```

---

## Resumo

| Pasta        | Função                                      |
|-------------|---------------------------------------------|
| `app/`      | Raiz: layout, página inicial, middleware   |
| `app/admin/`| Área admin: dashboard, carros, motos       |
| `app/api/`  | API REST: auth, cars, motorcycles, etc.     |
| `app/components/` | UI compartilhada e seções da home     |
