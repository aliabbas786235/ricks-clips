// SET - "03_pizza_en": Same Pizza Street + Shop Interior + Corporate HQ, with English voiceover.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {PizzaWorld, PizzaProps} from '../../engine/kits/pizza/pizzeria';
import {Car} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '03_pizza_en/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, st, tod}) => (
  <>
    <PizzaWorld tod={tod} />
    <PizzaProps fx={st.fx} f={f} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
  </>
);
export const SetAfter: React.FC<P> = () => null;
