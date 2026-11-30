declare module 'react-simple-maps' {
  import { ReactNode, ComponentType } from 'react';

  export interface GeographyProps {
    geography: any;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    className?: string;
    onClick?: (geography: any, event: MouseEvent) => void;
    onHover?: (geography: any, event: MouseEvent) => void;
    style?: object;
  }

  export interface GeographiesProps {
    geography: any;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    children?: (props: { geographies: any[] }) => ReactNode;
    className?: string;
    style?: object;
  }

  export interface ComposableMapProps {
    projection?: string;
    projectionConfig?: object;
    width?: number;
    height?: number;
    margin?: { top: number; right: number; bottom: number; left: number };
    className?: string;
    style?: object;
    children?: ReactNode;
  }

  export interface ZoomableGroupProps {
    center?: [number, number];
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    translateExtent?: [[number, number], [number, number]];
    scaleExtent?: [number, number];
    onMoveStart?: () => void;
    onMove?: () => void;
    onMoveEnd?: () => void;
    children?: ReactNode;
  }

  export const ComposableMap: ComponentType<ComposableMapProps>;
  export const Geographies: ComponentType<GeographiesProps>;
  export const Geography: ComponentType<GeographyProps>;
  export const ZoomableGroup: ComponentType<ZoomableGroupProps>;
}
