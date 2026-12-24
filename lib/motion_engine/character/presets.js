/**
 * Reusable historical & documentary character presets for EP02/EP03+.
 * Edit one dictionary here to re-skin any character across the entire film!
 */
(function (global) {
  'use strict';

  const CAST = {
    fraunhofer: { name: 'Fraunhofer (1814)', skin: '#EDC5A2', hair: '#4B3222', hairStyle: 'wavy', coat: '#2B3242', coatStyle: 'frock', shirt: '#EFE6D5', tie: '#B91C1C', glasses: true, scarf: null, pants: '#1F2430' },
    kirchhoff:  { name: 'Kirchhoff (1861)',  skin: '#EAC19E', hair: '#3B2820', hairStyle: 'baldSides', coat: '#1E293B', coatStyle: 'frock', shirt: '#F8FAFC', tie: '#0369A1', beard: true, mustache: true, glasses: true, pants: '#0F172A' },
    bunsen:     { name: 'Bunsen (1861)',     skin: '#EBC3A2', hair: '#94A3B8', hairStyle: 'wavy', coat: '#3F3229', coatStyle: 'labcoat', shirt: '#EFEAE0', tie: '#92400E', mustache: true, pants: '#1C1917' },
    draper:     { name: 'Henry Draper (1872)', skin: '#E9BF9C', hair: '#4A2E20', hairStyle: 'curly', coat: '#2A2D38', coatStyle: 'frock', shirt: '#F8FAFC', tie: '#38BDF8', beard: true, pants: '#181A22' },
    janssen:    { name: 'Janssen (1868)',    skin: '#E8BC98', hair: '#475569', hairStyle: 'wavy', hat: 'tophat', coat: '#1D222B', coatStyle: 'frock', shirt: '#F1F5F9', tie: '#FACC15', beard: true, pants: '#14171D' },
    saha:       { name: 'Meghnad Saha (1920)', skin: '#BA855E', hair: '#1E1B18', hairStyle: 'wavy', coat: '#EAE2D0', coatStyle: 'kurta', glasses: true, mustache: false, pants: '#1E293B', scarf: '#B45309' },
    payne:      { name: 'Cecilia Payne (1925)', skin: '#F0CBB0', hair: '#5C3A21', hairStyle: 'bun', coat: '#3B5978', coatStyle: 'dress', shirt: '#F8FAFC', tie: null, pants: '#1E293B', scarf: '#38BDF8' },
    russell:    { name: 'H. N. Russell (1925)', skin: '#E8C0A2', hair: '#CBD5E1', hairStyle: 'baldSides', coat: '#2C2A32', coatStyle: 'frock', shirt: '#F8FAFC', tie: '#7F1D1D', glasses: true, mustache: true, pants: '#1A1920' },
    leighton:   { name: 'Bob Leighton (1960)', skin: '#EBC2A0', hair: '#52443A', hairStyle: 'wavy', coat: '#F1EDE4', coatStyle: 'labcoat', shirt: '#3B82F6', tie: '#1E3A8A', glasses: true, pants: '#334155' },
    fossat:     { name: 'South Pole (1979)', skin: '#E6BC9A', hair: '#3B2820', hat: 'parkaHood', coat: '#B91C1C', coatStyle: 'parka', scarf: '#FBBF24', pants: '#1E293B' },
    narrator:   { name: 'Guide', skin: '#C89268', hair: '#1C1917', hairStyle: 'wavy', coat: '#1E293B', coatStyle: 'labcoat', shirt: '#38BDF8', tie: '#FBBF24', glasses: false, pants: '#0F172A' },
  };

  global.CharPresets = CAST;
})(typeof window !== 'undefined' ? window : globalThis);
