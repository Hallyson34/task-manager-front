export interface Car {
  id: number;
  model: string;
  year: number;
  transmission: string;
  price: string;
  image: string;
}

export interface Motorcycle {
  id: number;
  model: string;
  year: number;
  price: string;
  image: string;
}

export interface Vehicle {
  model: string;
  year?: number;
}

export interface Feature {
  icon: React.ComponentType<{ className?: string; size?: number }>;
  title: string;
  description: string;
}

/** Item do menu: rota interna ou âncora na home */
export interface NavItem {
  label: string;
  /** Ex.: `/carros`, `/motos` */
  href?: string;
  /** ID da seção na home, ex.: `localizacao` */
  sectionId?: string;
}
