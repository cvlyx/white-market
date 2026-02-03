declare module 'lucide-react' {
  import { FC, SVGProps } from 'react';
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    stroke?: string | number;
  }
  export type Icon = FC<IconProps>;
  export const Search: Icon;
  export const ShoppingBag: Icon;
  export const Menu: Icon;
  export const User: Icon;
  export const X: Icon;
  export const Upload: Icon;
  export const PlusCircle: Icon;
  export const Trash2: Icon;
  export const MoreHorizontal: Icon;
  export const DollarSign: Icon;
  export const Package: Icon;
  export const MessageSquare: Icon;
  export const TrendingUp: Icon;
  export const Users: Icon;
  export const ShoppingCart: Icon;
  // Add other icons as needed
}
