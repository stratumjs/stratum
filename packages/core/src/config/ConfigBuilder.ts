import type { ConfigValue } from './ConfigTypes.js';
import { ConfigRepository } from './ConfigRepository.js';
import { deepMerge } from './internal/merge.js';

/**
 * Configuration builder for layered configuration.
 * Layers are merged in order, with later layers overriding earlier ones.
 */
export class ConfigBuilder {
  /**
   * Configuration layers (in order of precedence: first is lowest, last is highest)
   */
  private readonly layers: Array<Record<string, ConfigValue>> = [];

  /**
   * Add a configuration layer.
   * Later layers override earlier layers.
   * 
   * @param layer - Configuration layer to add
   * @returns This builder for chaining
   */
  addLayer(layer: Record<string, ConfigValue>): this {
    this.layers.push(layer);
    return this;
  }

  /**
   * Build the final configuration repository.
   * Merges all layers in order.
   * 
   * @returns Immutable configuration repository
   */
  build(): ConfigRepository {
    if (this.layers.length === 0) {
      return new ConfigRepository({});
    }

    // Start with first layer, then merge each subsequent layer
    let merged = { ...this.layers[0] };
    for (let i = 1; i < this.layers.length; i++) {
      merged = deepMerge(merged, this.layers[i]);
    }

    return new ConfigRepository(merged);
  }
}
