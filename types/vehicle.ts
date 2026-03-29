export interface BaseVehicle {
  id: string;
  // Informações Básicas
  brand: string; // Marca (ex: Volkswagen, Honda)
  model: string; // Modelo (ex: Nivus, Civic)
  /** Nome exibido (Marca + Modelo + Versão ou texto livre); persistido no banco */
  name?: string;
  version?: string; // Versão (ex: EX, LX, Sport)
  category: string; // Categoria (Sedã, Hatch, SUV, Pickup, Van, Conversível, Cupê)
  
  // Ano e Quilometragem
  yearManufacture: number; // Ano de fabricação
  yearModel: number; // Ano do modelo
  mileage?: number | null; // Quilometragem (opcional)
  
  // Motor e Performance
  fuelType: string; // Tipo de combustível (Flex, Gasolina, Álcool, Diesel, Elétrico, Híbrido)
  transmission: string; // Tipo de câmbio (Manual, Automático, Automatizado)
  engineSize?: string; // Cilindrada do motor (ex: 1.0, 1.6, 2.0)
  
  // Cor e Acabamento
  color: string; // Cor principal
  
  // Preço
  price: number;
  
  // Imagens
  images: string[]; // URLs das imagens
  
  // Documentação
  licensePlateEnd?: string; // Final da placa
  
  // Observações
  observations?: string; // Observações gerais do vendedor
  highlights?: string; // Destaques (ex: "Única dona, nunca batido")
  
  // Opcionais e Equipamentos
  features: VehicleFeature[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  active: boolean; // Se está ativo para exibição
  featured?: boolean; // Se é destaque
}

export interface VehicleFeature {
  category: FeatureCategory;
  name: string;
  checked: boolean;
}

export type FeatureCategory = 
  | 'conforto'
  | 'seguranca'
  | 'tecnologia'
  | 'interior'
  | 'exterior'
  | 'performance'
  | 'outros';

export interface Car extends BaseVehicle {
  type: 'car';
  doors?: number; // Número de portas
  seats?: number; // Número de assentos
}

export interface Motorcycle extends BaseVehicle {
  type: 'motorcycle';
  cylinderCapacity?: string; // Cilindradas (ex: 160cc, 300cc)
  style?: string; // Estilo (Sport, Custom, Trail, etc)
}

export type Vehicle = Car | Motorcycle;

// Features padrão disponíveis
export const DEFAULT_CAR_FEATURES: { category: FeatureCategory; items: string[] }[] = [
  {
    category: 'conforto',
    items: [
      'Ar Condicionado',
      'Ar Digital',
      'Banco de Couro',
      'Apoio de Braço Central',
      'Bancos Aquecidos',
      'Bancos Elétricos',
      'Teto Solar',
      'Volante com Regulagem',
      'Vidro Elétrico',
    ]
  },
  {
    category: 'seguranca',
    items: [
      'Air Bag',
      'Air Bags Laterais',
      'Air Bag Cortina',
      'Freios ABS',
      'Controle de Estabilidade ESP',
      'Controle de Tração',
      'Trava Elétrica',
      'Sensor de Estacionamento',
      'Câmera de Ré',
      'Alerta de Colisão Frontal',
      'Alerta de Mudança de Faixa',
      'Alerta de Ponto Cego',
      'Frenagem Autônoma',
      'Assistente de Partida em Rampa',
      'Isofix',
      'Monitoramento da Pressão dos Pneus',
    ]
  },
  {
    category: 'tecnologia',
    items: [
      'Central Multimídia',
      'Painel Digital',
      'Chave Presencial',
      'Volante Multifuncional',
      'Piloto Automático',
      'Controle de Cruzeiro Adaptativo',
      'Start/Stop',
      'Assistente de Estacionamento',
    ]
  },
  {
    category: 'exterior',
    items: [
      'Rodas de Liga Leve',
      'Farol de Neblina',
      'Farol de Led',
      'Farol Xenon',
      'Retrovisor Elétrico',
      'Rebatimento Elétrico do Retrovisor',
      'Retrovisor Fotocrômico',
      'Repetidor Seta Retrovisor',
      'Direção Elétrica',
      'Direção Hidráulica',
      'Acendimento Automático dos Faróis',
      'Sensor de Chuva Parabrisa',
      'Abertura Automática Porta Malas',
    ]
  }
];

export const DEFAULT_MOTORCYCLE_FEATURES: { category: FeatureCategory; items: string[] }[] = [
  {
    category: 'seguranca',
    items: [
      'Freios ABS',
      'Controle de Tração',
      'Alarme',
      'Rastreador',
      'Protetor de Motor',
      'Protetor de Carenagem',
    ]
  },
  {
    category: 'conforto',
    items: [
      'Banco Confort',
      'Manoplas Aquecidas',
      'Parabrisa',
      'Baú',
      'Alforges',
    ]
  },
  {
    category: 'tecnologia',
    items: [
      'Painel Digital',
      'Entrada USB',
      'Computador de Bordo',
    ]
  },
  {
    category: 'performance',
    items: [
      'Escapamento Esportivo',
    ]
  },
  {
    category: 'exterior',
    items: [
      'Farol de LED',
      'Setas em LED',
      'Rodas de Liga Leve',
    ]
  }
];
