// Shared, deliberately matte palette so every model sits in the exhibition's warm paper world.
export function createMaterials(THREE) {
  const physical = options => new THREE.MeshPhysicalMaterial(options);
  return {
    brass: physical({ color: 0xa8894a, metalness: .9, roughness: .34, anisotropy: .5, anisotropyRotation: Math.PI / 2 }),
    steel: physical({ color: 0x9a978f, metalness: .8, roughness: .32 }),
    bakelite: physical({ color: 0x2b2420, roughness: .42, clearcoat: .4, clearcoatRoughness: .5 }),
    creamPlastic: physical({ color: 0xe9e1cf, roughness: .5, clearcoat: .25, clearcoatRoughness: .6 }),
    ivory: physical({ color: 0xeee3c8, roughness: .45, clearcoat: .3, clearcoatRoughness: .4, sheen: .3 }),
    greyPlastic: physical({ color: 0x8d8c88, roughness: .62 }),
    blackPlastic: physical({ color: 0x24242a, roughness: .55 }),
    paper: physical({ color: 0xefe4cc, roughness: .92, side: THREE.DoubleSide }),
    ink: physical({ color: 0x2a2433, roughness: .8 }),
    wax: physical({ color: 0x9c2c1c, roughness: .35, clearcoat: .5 }),
    pcb: physical({ color: 0x23463a, roughness: .7 }),
    copper: physical({ color: 0xb8724a, metalness: .9, roughness: .35 }),
    glass: physical({ color: 0xffffff, roughness: .06, transmission: .9, thickness: .2, transparent: true, opacity: .55 }),
    rubber: physical({ color: 0x3a3532, roughness: .9 }),
    concept: physical({ color: 0xf5eddc, roughness: .55, transmission: .35, thickness: .5, transparent: true, opacity: .82 }),
    ghost: physical({ color: 0xd9cdb5, roughness: 1, transparent: true, opacity: .14, depthWrite: false }),
    highlight: new THREE.Color(0xac2f15)
  };
}
