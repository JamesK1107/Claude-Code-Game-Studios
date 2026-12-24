// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// a figure: white when struck, darker when its turn is spent, breaking up in a pixel pattern when it dies
shader_type canvas_item;
uniform float flash; uniform float dim; uniform float melt;
float bayer(vec2 p) { ivec2 q = ivec2(int(p.x) & 3, int(p.y) & 3); int m[16] = int[](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[q.y * 4 + q.x]) + 0.5) / 16.0; }
void fragment() {
	vec2 px = floor(UV / TEXTURE_PIXEL_SIZE);
	if (melt > 0.0 && bayer(px) < melt) { COLOR.a = 0.0; }
	float l = dot(COLOR.rgb, vec3(0.3, 0.59, 0.11));
	COLOR.rgb *= mix(1.0, 0.5, dim);
	if (flash > 0.0 && l > 0.004) { COLOR.rgb = vec3(0.75); }
}
