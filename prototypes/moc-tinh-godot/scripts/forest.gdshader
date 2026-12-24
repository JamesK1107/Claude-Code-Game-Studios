// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// the web game's forest, its leaves stirring one pixel at a time; the moon and the ground stay still
shader_type canvas_item;
void fragment() {
	vec2 p = UV / TEXTURE_PIXEL_SIZE; float h = 1.0 - smoothstep(20.0, 58.0, p.y);
	float s = sin(TIME * 0.9 + p.y * 0.09 + floor(p.x / 9.0) * 0.8) + 0.5 * sin(TIME * 2.1 + p.x * 0.05);
	vec4 a = texture(TEXTURE, UV), b = texture(TEXTURE, UV + vec2(floor(s * h * 1.1 + 0.5), 0.0) * TEXTURE_PIXEL_SIZE);
	float la = dot(a.rgb, vec3(0.33)), lb = dot(b.rgb, vec3(0.33));
	COLOR = (la > 0.3 || lb > 0.3) ? a : b;
	if (la > 0.3 && p.y < 40.0) { COLOR.rgb *= 1.25; } // the moon is a lamp, bright enough to glow
}
