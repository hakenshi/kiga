import { MeshPhysicalMaterial } from "three";

/**
 * "Kiga · Vidro fosco" de design/blender/materiais.blend. O GLB não carrega esse
 * material (é um grupo de nodes do Cycles), então os valores são repetidos aqui,
 * com luz e opacidade ajustadas para a página. A cor vem de quem usa.
 */
export function glass() {
  const material = new MeshPhysicalMaterial({
    metalness: 0.095,
    roughness: 0.264,
    ior: 1.46,
    clearcoat: 0.36,
    clearcoatRoughness: 0.075,
    opacity: 0.34,
    transparent: true,
  });

  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
        // Bordas mais claras e opacas que o centro
        float edge = pow(1.0 - abs(dot(normal, geometryViewDir)), 1.9);
        float rim = smoothstep(0.0, 0.45, edge);
        // Reflexo diagonal suave: a face é plana e, sem ele, fica de uma cor só
        float diagonal = 0.3 * vViewPosition.y - vViewPosition.x;
        float sheen = 1.0 - smoothstep(-0.022, 0.018, diagonal);
        float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);

        outgoingLight += diffuse * (sheen * 0.5 + rim * 1.6);
        outgoingLight *= 0.93 + grain * 0.14;
        diffuseColor.a = min(1.0, opacity + sheen * 0.2 + rim * 0.5);
        #include <opaque_fragment>
      `,
    );
  };

  return material;
}

/**
 * Papel de vidro do diário, com base no render de design/blender/diario-animado.blend.
 * Rugosidade e verniz vêm do próprio GLB; a transmissão sai porque o canvas é transparente.
 */
export function glassPaper(material: MeshPhysicalMaterial, opacity: number) {
  material.transmission = 0;
  material.transparent = true;
  material.opacity = opacity;

  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      /* glsl */ `
        #include <project_vertex>
        // A câmera é ortográfica: dividir pela distância dá a perspectiva do livro aberto
        float perspective = 1.0 - (mvPosition.z + 1.0) / 0.6;
        gl_Position.z *= perspective;
        gl_Position.w = perspective;
      `,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
        // Luz de cima e da esquerda, com um brilho onde a página se curva
        float light = smoothstep(-0.2, 0.95, dot(normal, normalize(vec3(-0.35, 0.8, 0.5))));
        float gloss = exp(-pow((normal.x - 0.16) / 0.11, 2.0));
        float rim = smoothstep(0.55, 1.0, 1.0 - abs(dot(normal, geometryViewDir)));

        outgoingLight = outgoingLight * 0.3 + diffuse * (0.12 + light * 0.62 + gloss * 0.35);
        diffuseColor.a = min(1.0, opacity * (1.0 + gloss * 1.3 + rim * 1.8));
        #include <opaque_fragment>
      `,
    );
  };
}
