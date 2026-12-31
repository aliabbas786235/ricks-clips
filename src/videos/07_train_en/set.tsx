// SET — "07_train_en": Open 3D Storm Canyon, Collapsing Iron Bridge & Night Express Train
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {CanyonWorld, CanyonProps, type CanyonFx} from '../../engine/kits/canyon/canyon';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '07_train_en/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, st, tod}) => (
  <>
    <CanyonWorld tod={tod} fx={st.fx as CanyonFx} f={f} />
    <CanyonProps fx={st.fx as CanyonFx} f={f} />
  </>
);
export const SetAfter: React.FC<P> = () => null;
