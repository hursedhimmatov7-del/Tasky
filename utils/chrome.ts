// Шейдер хромовой галочки: объём и отражения считаются прямо на видеокарте, без 3D-библиотек.
// room — отражение студии: светлые окна и сиреневая тень.
// tube — галочка из двух прямых и дуги: x — отступ от оси, y — путь вдоль неё, zw — направление наружу.
// В main три галочки: ближняя рисуется первой и закрывает дальние, glint даёт радужный край.
export const vertexShader = `
attribute vec2 point;
void main() { gl_Position = vec4(point, 0., 1.); }
`

export const fragmentShader = `
precision highp float;
uniform vec2 elbow, pointer;
uniform float unit, time, reach;

const vec2 LEFT = vec2(-.66, .75), RIGHT = vec2(.6, .8);

float room(float a) {
  float tone = .72 + .2 * sin(a * 2.1 + .6);
  tone = mix(tone, .5, smoothstep(.5, .95, sin(a * 1.35 - .4)));
  tone = mix(tone, 1., smoothstep(.35, .8, sin(a * 2.6 + 2.2)));
  return tone;
}

vec4 tube(vec2 p, float bend) {
  float turn = acos(dot(LEFT, RIGHT)) * .5;
  vec2 axis = normalize(LEFT + RIGHT);
  vec2 center = axis * bend / sin(turn);
  float cut = bend / tan(turn);
  vec2 outLeft = vec2(-LEFT.y, LEFT.x), outRight = vec2(RIGHT.y, -RIGHT.x);
  float a = dot(p, LEFT) - cut, b = dot(p, RIGHT) - cut;
  float da = dot(p, outLeft), db = dot(p, outRight);
  float arc = bend * (3.14159 - 2. * turn);
  if (a > 0. && (b <= 0. || abs(da) < abs(db))) return vec4(da, -a, outLeft);
  if (b > 0.) return vec4(db, arc + b, outRight);
  vec2 ray = p - center;
  float angle = acos(clamp(dot(normalize(ray), outLeft), -1., 1.));
  return vec4(length(ray) - bend, angle * bend, normalize(ray));
}

void main() {
  vec2 p = (gl_FragCoord.xy - elbow) / unit;
  float width = .115;
  vec4 result = vec4(0.);
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    vec4 t = tube(p - vec2(n * .3, -n * .02), .2 + n * .02);
    float start = -.62 + n * .1, tip = mix(start, 2.6, clamp(reach * 1.25 - n * .12, 0., 1.));
    float along = clamp(t.y, start + width, max(tip - width, start + width));
    float side = t.x, cap = t.y - along;
    float v = length(vec2(side, cap)) / width;
    float edge = 1.4 / (unit * width);
    float mask = (1. - smoothstep(1. - edge, 1. + edge, v)) * step(start, tip - .001);
    v = min(v, 1.);
    float bevel = pow(v, 3.2);
    float swirl = t.y * 1.15 + n * 1.7 + time * .16 + dot(pointer, vec2(.5, .35));
    float body = swirl + side / width * .55 + bevel * side / (length(vec2(side, cap)) + .0001) * 1.9 + t.w * side / width * .5;
    float glint = smoothstep(.0, 1., sin(t.y * 2.1 - side * 7. * side / width - time * .22 + n * 2. + pointer.x * .6));
    float spread = .04 + .15 * glint * (1. - bevel);
    vec3 color = vec3(room(body - spread), room(body), room(body + spread));
    color = mix(color, color * vec3(.93, .93, 1.02), .8);
    color = mix(color, vec3(.985, .985, 1.), smoothstep(.62, .8, v) * (1. - smoothstep(.86, .95, v)) * .85);
    color = mix(color, vec3(.52, .52, .62), smoothstep(.88, 1., v) * .8);
    color *= 1. - .12 * (1. - smoothstep(.0, .5, v)) * (1. - glint);
    result += vec4(color, 1.) * mask * (1. - result.a);
  }
  gl_FragColor = result;
}
`
