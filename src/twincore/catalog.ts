export type ZoneId = 'warehouse' | 'assembly' | 'utilities';
export type EquipmentKind = 'motor' | 'conveyor' | 'forklift' | 'scanner' | 'robot' | 'press' | 'fan' | 'transformer' | 'solar' | 'pump';
export type Coordinates = readonly [number, number, number];

export const zones = {
  warehouse: { name: 'Automated Warehouse', short: 'Warehouse', code: 'WH-01', detail: 'Cell A-03 · Sortation and dispatch', center: [-30, 0, 2] as Coordinates },
  assembly: { name: 'Robotic Assembly Hall', short: 'Assembly Hall', code: 'MF-02', detail: 'Line B-01 · Robotic manufacturing', center: [19, 0, -13] as Coordinates },
  utilities: { name: 'Energy & Utilities', short: 'Energy & Utilities', code: 'UT-03', detail: 'Grid S2 · Campus energy distribution', center: [39, 0, 22] as Coordinates },
};

export interface Equipment {
  id: string;
  name: string;
  kind: EquipmentKind;
  zone: ZoneId;
  position: Coordinates;
  reference: string;
  temperature: number;
  vibration: number;
  power: number;
  throughput: number;
}

export const equipment: readonly Equipment[] = [
  { id: 'CV-204', name: 'Conveyor motor', zone: 'warehouse', kind: 'motor', position: [-7.4, 1.15, 3.4], reference: 'Electric motor · Infeed', temperature: 64, vibration: 2.9, power: 3.6, throughput: 0 },
  { id: 'CV-211', name: 'Sortation conveyor', zone: 'warehouse', kind: 'conveyor', position: [2.1, 1.45, 2], reference: 'Roller conveyor · Sortation', temperature: 42, vibration: 1.5, power: 9.7, throughput: 428 },
  { id: 'FK-017', name: 'Autonomous forklift', zone: 'warehouse', kind: 'forklift', position: [-9, 1.5, 8], reference: 'Electric lift · Dispatch', temperature: 36, vibration: 1.1, power: 5.4, throughput: 0 },
  { id: 'SC-015', name: 'Parcel scanner', zone: 'warehouse', kind: 'scanner', position: [9, 2.8, 2], reference: 'Vision gate · Outbound QA', temperature: 37, vibration: .6, power: 2.1, throughput: 0 },
  { id: 'RB-101', name: 'Pick-and-place robot', zone: 'assembly', kind: 'robot', position: [-8, 3.4, -1.5], reference: 'Six-axis manipulator · Station 01', temperature: 58, vibration: 2.6, power: 45, throughput: 740 },
  { id: 'RB-102', name: 'Welding robot', zone: 'assembly', kind: 'robot', position: [2, 3.4, -1.5], reference: 'Six-axis manipulator · Station 02', temperature: 62, vibration: 2.2, power: 62, throughput: 0 },
  { id: 'PR-301', name: 'Hydraulic press', zone: 'assembly', kind: 'press', position: [12, 3.4, 0], reference: 'Servo press · Forming', temperature: 70, vibration: 3.3, power: 105, throughput: 810 },
  { id: 'AH-032', name: 'Assembly extract fan', zone: 'assembly', kind: 'fan', position: [10, 2.2, -7], reference: 'Axial ventilation · Extraction', temperature: 35, vibration: 1.2, power: 18, throughput: 0 },
  { id: 'SB-002', name: 'Substation S2', zone: 'utilities', kind: 'transformer', position: [-6, 2.2, 0], reference: 'Transformer · 11 kV distribution', temperature: 51, vibration: .7, power: 94, throughput: 0 },
  { id: 'HV-012', name: 'Cooling plant', zone: 'utilities', kind: 'fan', position: [1, 2.2, 2], reference: 'Air-cooled chiller · Loop 01', temperature: 29, vibration: 1.3, power: 41, throughput: 0 },
  { id: 'PV-008', name: 'Solar inverter', zone: 'utilities', kind: 'solar', position: [8, 1.6, -3.4], reference: 'Photovoltaic array · Inverter 08', temperature: 39, vibration: .3, power: 26, throughput: 0 },
  { id: 'PM-016', name: 'Circulation pump', zone: 'utilities', kind: 'pump', position: [7, 1.2, 4], reference: 'Centrifugal pump · Water loop', temperature: 43, vibration: 1.8, power: 14, throughput: 0 },
];

export const byId = new Map(equipment.map(asset => [asset.id, asset]));

export const campusPins: readonly { id: string; label: string; position: Coordinates; zone: ZoneId; asset?: string }[] = [
  { id: 'warehouse', label: 'Warehouse', position: [-29, 12.7, 9], zone: 'warehouse' },
  { id: 'assembly', label: 'Assembly Hall', position: [19, 15.6, -1], zone: 'assembly' },
  { id: 'utilities', label: 'Substation S2', position: [45, 5, 25], zone: 'utilities', asset: 'SB-002' },
  { id: 'solar', label: 'Solar array', position: [-27, 13.5, -13], zone: 'utilities', asset: 'PV-008' },
  { id: 'loading', label: 'Loading bays', position: [-29, 4.2, 29], zone: 'warehouse' },
  { id: 'infeed', label: 'Conveyor CV-204', position: [-13, 6.1, 17.5], zone: 'warehouse', asset: 'CV-204' },
  { id: 'hvac', label: 'Rooftop HVAC', position: [22, 16.3, -23], zone: 'utilities', asset: 'HV-012' },
];

export const metrics = {
  temperature: { label: 'Temperature', unit: '°C' },
  vibration: { label: 'Vibration', unit: 'mm/s' },
  power: { label: 'Power', unit: 'kW' },
  health: { label: 'Machine health', unit: '%' },
  throughput: { label: 'Throughput', unit: 'units/h' },
  speed: { label: 'Speed', unit: 'rpm' },
};

export function recentService(asset: Equipment, epoch: number) {
  const offset = equipment.indexOf(asset) % 7;
  return [
    { id: `${asset.id}-1`, service: 'Preventive inspection', note: 'Checked guards, fasteners and operating measurements.', technician: 'K. Morgan', days: 8 + offset },
    { id: `${asset.id}-2`, service: asset.kind === 'robot' ? 'Axis calibration' : 'Component service', note: 'Verified the unit at design load after service.', technician: 'R. Patel', days: 41 + offset },
    { id: `${asset.id}-3`, service: 'Scheduled maintenance', note: 'Service completed. Equipment returned to operation.', technician: 'J. Chen', days: 92 + offset },
  ].map(entry => ({ ...entry, asset, date: epoch - entry.days * 86400000 }));
}
