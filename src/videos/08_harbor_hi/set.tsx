// SET — "08_harbor_hi": Sunny Open 3D Coastal Harbor & Giant Cargo Ship
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {HarborWorld, HarborProps, type HarborFx} from '../../engine/kits/harbor/harbor';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '08_harbor_hi/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, st, tod}) => (
  <>
    <HarborWorld tod={tod} fx={st.fx as HarborFx} f={f} />
    <HarborProps fx={st.fx as HarborFx} f={f} />
  </>
);
export const SetAfter: React.FC<P> = () => null;
