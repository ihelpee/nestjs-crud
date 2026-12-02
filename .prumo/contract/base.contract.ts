/**
 * FROZEN CONTRACTS & BOUNDARY INTERFACES
 *
 * Derived from .prumo/intent/ BEFORE implementation begins.
 * Implementation (src/**) imports this; oracles import this.
 * This file MUST NOT import src/**.
 */

export interface DomainEvent {
  id: string;
  occurredAt: string;
  payload: Record<string, unknown>;
}
