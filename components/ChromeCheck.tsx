'use client'

import { useEffect, useRef } from 'react'
import { fragmentShader, vertexShader } from '@/utils/chrome'

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

// filled от 0 до 1: на сколько галочки уже прочерчены
const ChromeCheck = ({ filled = 1, className }: { filled?: number; className: string }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef(filled)

  useEffect(() => {
    target.current = filled
  }, [filled])

  useEffect(() => {
    const element = canvas.current
    const gl = element?.getContext('webgl')
    const program = gl && createProgram(gl)
    if (!element || !gl || !program) return

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0 }
    const smooth = { x: 0, y: 0 }
    let reach = 0
    let last = 0
    let frame = 0

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const point = gl.getAttribLocation(program, 'point')
    gl.enableVertexAttribArray(point)
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)
    const uniforms = Object.fromEntries(['elbow', 'unit', 'time', 'reach', 'pointer'].map((name) => [name, gl.getUniformLocation(program, name)]))

    function draw(now: number) {
      frame = requestAnimationFrame(draw)
      if (!element || !gl) return
      const box = element.getBoundingClientRect()
      if (box.bottom < 0 || box.top > window.innerHeight || !box.width) return

      const scale = Math.min(window.devicePixelRatio, 1.5)
      const width = Math.round(box.width * scale)
      const height = Math.round(box.height * scale)
      const resized = element.width !== width || element.height !== height
      if (calm && !resized && reach === target.current) return
      if (resized) {
        element.width = width
        element.height = height
        gl.viewport(0, 0, width, height)
      }

      const step = Math.min((now - last) / 1000, 0.05)
      last = now
      reach = calm ? target.current : reach + (target.current - reach) * (1 - Math.exp(-step * 2.4))
      smooth.x += (pointer.x - smooth.x) * step * 3
      smooth.y += (pointer.y - smooth.y) * step * 3

      const unit = Math.min(height * 0.72, width * 0.75)
      gl.uniform2f(uniforms.elbow, Math.max(width * 0.6, unit * 0.72), Math.min(height * 0.13, unit * 0.2))
      gl.uniform1f(uniforms.unit, unit)
      gl.uniform1f(uniforms.time, calm ? 0 : now / 1000)
      gl.uniform1f(uniforms.reach, reach)
      gl.uniform2f(uniforms.pointer, smooth.x, smooth.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    function followPointer(event: PointerEvent) {
      pointer.x = event.clientX / window.innerWidth * 2 - 1
      pointer.y = 1 - event.clientY / window.innerHeight * 2
    }

    frame = requestAnimationFrame(draw)
    if (!calm) window.addEventListener('pointermove', followPointer)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', followPointer)
    }
  }, [])

  return <canvas ref={canvas} aria-hidden='true' className={className} />
}

export default ChromeCheck
