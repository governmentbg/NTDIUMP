# Vehicle Lookup Strategy for Trip-Based Routing

## Problem

When a route includes a specific trip ID, the system needs to display the vehicle assigned to that trip. Trips may not have started yet (future trips), so real-time vehicle positions may not match the trip ID directly.

## Solution: 2-Stage Lookup

### Stage 1: Exact Trip ID Match
Query vehicles API with `tripIds` parameter. If vehicles found with matching trip ID, return immediately.

### Stage 2: Block ID Fallback
If Stage 1 returns empty:
1. Fetch trip details to get `blockId`
2. Query vehicles API with `blockIds` parameter
3. Return vehicles assigned to same block

### Block ID Explanation

GTFS `blockId` identifies sequential trips executed by the same vehicle during a service day. When a vehicle finishes trip A and continues to trip B, both trips share the same `blockId`. This enables finding which vehicle will execute a future trip.

## Implementation

### Files Modified

- `src/features/map/services/vehicleApi.ts` - 2-stage lookup logic
- `src/app/api/vehicles/route.ts` - Added blockId to GraphQL query, blockIds parameter support
- `src/app/api/trips/[tripId]/geometry/route.ts` - Added blockId to trip query
- `src/features/map/types/vehicle.types.ts` - Added blockId to TripGeometry interface

### Code Flow

```typescript
// Stage 1: Direct tripId match
const response = await fetch(`/api/vehicles?tripIds=${tripIds.join(",")}`);
if (vehicles.length > 0) return vehicles;

// Stage 2: BlockId lookup
const blockIds = [];
for (const tripId of tripIds) {
  const tripGeometry = await fetchTripGeometry(tripId);
  if (tripGeometry.blockId) blockIds.push(tripGeometry.blockId);
}

if (blockIds.length > 0) {
  const blockResponse = await fetch(`/api/vehicles?blockIds=${blockIds.join(",")}`);
  return blockResponse.vehicles;
}

return []; // No vehicles found
```

### Edge Cases

- **Null blockId**: ~7% of vehicles have no blockId (provider limitation). Returns empty array.
- **No vehicles found**: Returns empty array. UI handles gracefully.
- **Multiple trips**: Deduplicates blockIds before querying.

## Data Source

OpenTripPlanner v2 GraphQL API:
- `patterns.vehiclePositions[]` - Real-time vehicle positions with trip assignments
- `trip.blockId` - GTFS block assignment
- No direct `trip.vehicleId` field exists in OTP specification
