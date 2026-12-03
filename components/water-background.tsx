'use client';

import { useEffect, useRef } from 'react';

// Draw the light on the water procedurally, so the background needs no image assets.
const vertexShader = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragmentShader = `
  precision mediump float;
  uniform vec2 resolution;
  uniform float time;
  float water(vec2 p, float t) {
    vec2 q = p + vec2(0.018 * sin(p.y * 8.0 + t * 0.6),
                      0.018 * sin(p.x * 6.0 - t * 0.4));
    float a = sin(q.y * 48.0 + sin(q.x * 5.2 + q.y * 4.0 + t * 0.5) * 2.4 + t);
    float b = sin(q.y * 73.0 + q.x * 3.0 - sin(q.x * 8.0 - q.y * 9.0 - t * 0.4) * 2.0 - t * 0.8);
    float c = sin(q.y * 115.0 - q.x * 5.5 + sin(q.x * 13.0 + q.y * 12.0 + t * 0.3) * 1.4 + t * 0.7);
    return a * 0.54 + b * 0.29 + c * 0.17;
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    vec2 p = uv * vec2(resolution.x / resolution.y, 1.0);
    float t = time * 0.55;
    float h = water(p, t);
    float dx = (water(p + vec2(0.003, 0.0), t) - h) / 0.003;
    float dy = (water(p + vec2(0.0, 0.003), t) - h) / 0.003;
    vec3 normal = normalize(vec3(-dx * 0.014, -dy * 0.014, 1.0));
    float reflection = pow(max(dot(normal, normalize(vec3(0.2, 0.5, 1.0))), 0.0), 12.0);
    float rippleA = sin(p.y * 85.0 + sin(p.x * 9.0 + p.y * 7.0 + t) * 2.4 + t);
    float rippleB = sin(p.y * 132.0 - p.x * 4.0 + sin(p.x * 13.0 - t) * 2.0 - t);
    float glint = pow(max(rippleA * rippleB, 0.0), 9.0);
    float shade = normal.y * 0.032 + h * 0.008;
    vec3 base = mix(vec3(0.82, 0.88, 0.88), vec3(0.90, 0.93, 0.91), uv.y);
    gl_FragColor = vec4(base + shade + reflection * 0.045 + glint * 0.10, 1.0);
  }
`;

export default function WaterBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return; // The animated CSS background remains available.

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) return shader;
      gl!.deleteShader(shader);
      return null;
    }

    const vertex = compile(gl.VERTEX_SHADER, vertexShader);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentShader);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'resolution');
    const time = gl.getUniformLocation(program, 'time');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastDraw = 0;

    function draw(now: number) {
      if (!canvas || !gl) return;
      if (reducedMotion.matches || now - lastDraw >= 33) {
        const width = Math.max(1, Math.round(window.innerWidth));
        const height = Math.max(1, Math.round(window.innerHeight));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.uniform2f(resolution, width, height);
        gl.uniform1f(time, reducedMotion.matches ? 0 : now / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        lastDraw = now;
      }
      if (!reducedMotion.matches && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function restart() {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }
    reducedMotion.addEventListener('change', restart);
    window.addEventListener('resize', restart);
    document.addEventListener('visibilitychange', restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener('change', restart);
      window.removeEventListener('resize', restart);
      document.removeEventListener('visibilitychange', restart);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return <canvas ref={canvasRef} className="water-background" aria-hidden="true" />;
}
