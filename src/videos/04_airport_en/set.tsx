// SET — "04_airport_en": Unified 4-Zone 3D Airport Terminal (Check-In Hall + VIP Lounge + Panoramic Runway + 2nd-Floor Boss Mezzanine)
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {AirportWorld, AirportProps} from '../../engine/kits/airport/airport';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '04_airport_en/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, st, tod}) => (
  <>
    <AirportWorld tod={tod} skyMode={st.fx.skyMode} />
    <AirportProps fx={st.fx} f={f} />
  </>
);
export const SetAfter: React.FC<P> = () => null;
