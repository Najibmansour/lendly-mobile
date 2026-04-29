declare module "react-native-maps" {
  import type { ComponentType } from "react";
    import type { ViewProps } from "react-native";

  export interface LatLng {
    latitude: number;
    longitude: number;
  }

  export interface Region extends LatLng {
    latitudeDelta: number;
    longitudeDelta: number;
  }

  export interface MapEvent<T = any> {
    nativeEvent: {
      coordinate: LatLng;
      position?: {
        x: number;
        y: number;
      };
      action?: string;
      region?: Region;
    };
    target?: number;
    timeStamp?: number;
    type?: string;
  }

  export interface MapViewProps extends ViewProps {
    initialRegion?: Region;
    region?: Region;
    onRegionChangeComplete?: (region: Region) => void;
    onPress?: (event: MapEvent) => void;
    onPanDrag?: (event: MapEvent) => void;
    children?: React.ReactNode;
  }

  export const Marker: ComponentType<{
    coordinate: LatLng;
    draggable?: boolean;
    onDragEnd?: (event: MapEvent) => void;
    pinColor?: string;
  }>;

  const MapView: ComponentType<MapViewProps>;
  export default MapView;
}
