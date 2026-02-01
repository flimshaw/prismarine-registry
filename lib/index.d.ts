import { IndexedData } from 'minecraft-data'
import { NBT } from 'prismarine-nbt'

interface RegistryOptions {
  /** If true, return a fallback block instead of throwing when encountering unknown block types */
  unknownBlockFallback?: boolean;
  /** The name of the block to use as fallback for unknown blocks (default: 'stone') */
  unknownBlockFallbackName?: string;
}

declare function loader(mcVersion: string, options?: RegistryOptions): loader.Registry
declare namespace loader {
  export interface RegistryPc extends IndexedData {
    loadDimensionCodec(codec: NBT): void;
    writeDimensionCodec(): NBT;
    _options?: RegistryOptions;
  }
  
  export interface RegistryBedrock extends IndexedData {
    handleStartGame(packet: any): void;
    writeItemStates(): ItemState[];
    getBlockClass(): any;
    _options?: RegistryOptions;
  }
  
  export type Registry = RegistryBedrock | RegistryPc
  export type ItemState = {
    name: string
    runtime_id: number
    component_based: boolean
  }
}

export = loader