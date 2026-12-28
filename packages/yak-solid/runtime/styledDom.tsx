// The styled tags, e.g. for styled.div. The compiler turns `styled.div` into
// the `__yak_div` export of "@yak/solid/internal".
//
// The Solid compiler makes a template only for JSX with a tag that it sees at
// build time, and it compiles JSX one way for the server and one way for the
// browser. So each tag has its element here as JSX, and the build keeps the
// JSX: dist/internal.jsx. The Solid compiler of the app compiles that file.
//
// Each element has the same form:
//
//   <button {...r()} class={cls(c, p)} style={s(p)} />
//
// `r` gives the props of the author without the keys of the styled layer.
// `c` gives the class names and `s` gives the style. The element is normal
// Solid code: a spread for the other props, then the class and the style.
//
// List taken from https://github.com/styled-components/styled-components/blob/e0019ba666fab4b5aaa2bff71ba6ad0005a299fd/packages/styled-components/src/utils/domElements.ts#L90
import { styled, styledTag as tag, elementClass as cls } from "./styled.js";

export const __yak_a = /*#__PURE__*/ tag((c, s, p, r) => (
  <a {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_abbr = /*#__PURE__*/ tag((c, s, p, r) => (
  <abbr {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_address = /*#__PURE__*/ tag((c, s, p, r) => (
  <address {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_area = /*#__PURE__*/ tag((c, s, p, r) => (
  <area {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_article = /*#__PURE__*/ tag((c, s, p, r) => (
  <article {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_aside = /*#__PURE__*/ tag((c, s, p, r) => (
  <aside {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_audio = /*#__PURE__*/ tag((c, s, p, r) => (
  <audio {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_b = /*#__PURE__*/ tag((c, s, p, r) => (
  <b {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_base = /*#__PURE__*/ tag((c, s, p, r) => (
  <base {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_bdi = /*#__PURE__*/ tag((c, s, p, r) => (
  <bdi {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_bdo = /*#__PURE__*/ tag((c, s, p, r) => (
  <bdo {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_big = /*#__PURE__*/ tag((c, s, p, r) => (
  <big {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_blockquote = /*#__PURE__*/ tag((c, s, p, r) => (
  <blockquote {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_body = /*#__PURE__*/ tag((c, s, p, r) => (
  <body {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_br = /*#__PURE__*/ tag((c, s, p, r) => (
  <br {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_button = /*#__PURE__*/ tag((c, s, p, r) => (
  <button {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_canvas = /*#__PURE__*/ tag((c, s, p, r) => (
  <canvas {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_caption = /*#__PURE__*/ tag((c, s, p, r) => (
  <caption {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_cite = /*#__PURE__*/ tag((c, s, p, r) => (
  <cite {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_code = /*#__PURE__*/ tag((c, s, p, r) => (
  <code {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_col = /*#__PURE__*/ tag((c, s, p, r) => (
  <col {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_colgroup = /*#__PURE__*/ tag((c, s, p, r) => (
  <colgroup {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_data = /*#__PURE__*/ tag((c, s, p, r) => (
  <data {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_datalist = /*#__PURE__*/ tag((c, s, p, r) => (
  <datalist {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_dd = /*#__PURE__*/ tag((c, s, p, r) => (
  <dd {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_del = /*#__PURE__*/ tag((c, s, p, r) => (
  <del {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_details = /*#__PURE__*/ tag((c, s, p, r) => (
  <details {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_dfn = /*#__PURE__*/ tag((c, s, p, r) => (
  <dfn {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_dialog = /*#__PURE__*/ tag((c, s, p, r) => (
  <dialog {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_div = /*#__PURE__*/ tag((c, s, p, r) => (
  <div {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_dl = /*#__PURE__*/ tag((c, s, p, r) => (
  <dl {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_dt = /*#__PURE__*/ tag((c, s, p, r) => (
  <dt {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_em = /*#__PURE__*/ tag((c, s, p, r) => (
  <em {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_embed = /*#__PURE__*/ tag((c, s, p, r) => (
  <embed {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_fieldset = /*#__PURE__*/ tag((c, s, p, r) => (
  <fieldset {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_figcaption = /*#__PURE__*/ tag((c, s, p, r) => (
  <figcaption {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_figure = /*#__PURE__*/ tag((c, s, p, r) => (
  <figure {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_footer = /*#__PURE__*/ tag((c, s, p, r) => (
  <footer {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_form = /*#__PURE__*/ tag((c, s, p, r) => (
  <form {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h1 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h1 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h2 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h2 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h3 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h3 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h4 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h4 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h5 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h5 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_h6 = /*#__PURE__*/ tag((c, s, p, r) => (
  <h6 {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_header = /*#__PURE__*/ tag((c, s, p, r) => (
  <header {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_hgroup = /*#__PURE__*/ tag((c, s, p, r) => (
  <hgroup {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_hr = /*#__PURE__*/ tag((c, s, p, r) => (
  <hr {...r()} class={cls(c, p)} style={s(p)} />
));
// no JSX: a browser adds <head> and <body> to an <html> template, so Solid
// rejects that template in a client-only build
export const __yak_html = /*#__PURE__*/ styled("html");
export const __yak_i = /*#__PURE__*/ tag((c, s, p, r) => (
  <i {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_iframe = /*#__PURE__*/ tag((c, s, p, r) => (
  <iframe {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_img = /*#__PURE__*/ tag((c, s, p, r) => (
  <img {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_input = /*#__PURE__*/ tag((c, s, p, r) => (
  <input {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_ins = /*#__PURE__*/ tag((c, s, p, r) => (
  <ins {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_kbd = /*#__PURE__*/ tag((c, s, p, r) => (
  <kbd {...r()} class={cls(c, p)} style={s(p)} />
));
// the Solid compiler rejects the JSX of this obsolete tag, so it has no element
export const __yak_keygen = /*#__PURE__*/ styled("keygen");
export const __yak_label = /*#__PURE__*/ tag((c, s, p, r) => (
  <label {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_legend = /*#__PURE__*/ tag((c, s, p, r) => (
  <legend {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_li = /*#__PURE__*/ tag((c, s, p, r) => (
  <li {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_link = /*#__PURE__*/ tag((c, s, p, r) => (
  <link {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_main = /*#__PURE__*/ tag((c, s, p, r) => (
  <main {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_map = /*#__PURE__*/ tag((c, s, p, r) => (
  <map {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_mark = /*#__PURE__*/ tag((c, s, p, r) => (
  <mark {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_menu = /*#__PURE__*/ tag((c, s, p, r) => (
  <menu {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_menuitem = /*#__PURE__*/ tag((c, s, p, r) => (
  <menuitem {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_meta = /*#__PURE__*/ tag((c, s, p, r) => (
  <meta {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_meter = /*#__PURE__*/ tag((c, s, p, r) => (
  <meter {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_nav = /*#__PURE__*/ tag((c, s, p, r) => (
  <nav {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_noscript = /*#__PURE__*/ tag((c, s, p, r) => (
  <noscript {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_object = /*#__PURE__*/ tag((c, s, p, r) => (
  <object {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_ol = /*#__PURE__*/ tag((c, s, p, r) => (
  <ol {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_optgroup = /*#__PURE__*/ tag((c, s, p, r) => (
  <optgroup {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_option = /*#__PURE__*/ tag((c, s, p, r) => (
  <option {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_output = /*#__PURE__*/ tag((c, s, p, r) => (
  <output {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_p = /*#__PURE__*/ tag((c, s, p, r) => (
  <p {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_param = /*#__PURE__*/ tag((c, s, p, r) => (
  <param {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_picture = /*#__PURE__*/ tag((c, s, p, r) => (
  <picture {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_pre = /*#__PURE__*/ tag((c, s, p, r) => (
  <pre {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_progress = /*#__PURE__*/ tag((c, s, p, r) => (
  <progress {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_q = /*#__PURE__*/ tag((c, s, p, r) => (
  <q {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_rp = /*#__PURE__*/ tag((c, s, p, r) => (
  <rp {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_rt = /*#__PURE__*/ tag((c, s, p, r) => (
  <rt {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_ruby = /*#__PURE__*/ tag((c, s, p, r) => (
  <ruby {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_s = /*#__PURE__*/ tag((c, s, p, r) => (
  <s {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_samp = /*#__PURE__*/ tag((c, s, p, r) => (
  <samp {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_script = /*#__PURE__*/ tag((c, s, p, r) => (
  <script {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_section = /*#__PURE__*/ tag((c, s, p, r) => (
  <section {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_select = /*#__PURE__*/ tag((c, s, p, r) => (
  <select {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_small = /*#__PURE__*/ tag((c, s, p, r) => (
  <small {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_source = /*#__PURE__*/ tag((c, s, p, r) => (
  <source {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_span = /*#__PURE__*/ tag((c, s, p, r) => (
  <span {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_strong = /*#__PURE__*/ tag((c, s, p, r) => (
  <strong {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_style = /*#__PURE__*/ tag((c, s, p, r) => (
  <style {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_sub = /*#__PURE__*/ tag((c, s, p, r) => (
  <sub {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_summary = /*#__PURE__*/ tag((c, s, p, r) => (
  <summary {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_sup = /*#__PURE__*/ tag((c, s, p, r) => (
  <sup {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_table = /*#__PURE__*/ tag((c, s, p, r) => (
  <table {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_tbody = /*#__PURE__*/ tag((c, s, p, r) => (
  <tbody {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_td = /*#__PURE__*/ tag((c, s, p, r) => (
  <td {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_textarea = /*#__PURE__*/ tag((c, s, p, r) => (
  <textarea {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_tfoot = /*#__PURE__*/ tag((c, s, p, r) => (
  <tfoot {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_th = /*#__PURE__*/ tag((c, s, p, r) => (
  <th {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_thead = /*#__PURE__*/ tag((c, s, p, r) => (
  <thead {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_time = /*#__PURE__*/ tag((c, s, p, r) => (
  <time {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_tr = /*#__PURE__*/ tag((c, s, p, r) => (
  <tr {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_track = /*#__PURE__*/ tag((c, s, p, r) => (
  <track {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_u = /*#__PURE__*/ tag((c, s, p, r) => (
  <u {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_ul = /*#__PURE__*/ tag((c, s, p, r) => (
  <ul {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_use = /*#__PURE__*/ tag((c, s, p, r) => (
  <use {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_var = /*#__PURE__*/ tag((c, s, p, r) => (
  <var {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_video = /*#__PURE__*/ tag((c, s, p, r) => (
  <video {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_wbr = /*#__PURE__*/ tag((c, s, p, r) => (
  <wbr {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_circle = /*#__PURE__*/ tag((c, s, p, r) => (
  <circle {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_clipPath = /*#__PURE__*/ tag((c, s, p, r) => (
  <clipPath {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_defs = /*#__PURE__*/ tag((c, s, p, r) => (
  <defs {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_ellipse = /*#__PURE__*/ tag((c, s, p, r) => (
  <ellipse {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_foreignObject = /*#__PURE__*/ tag((c, s, p, r) => (
  <foreignObject {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_g = /*#__PURE__*/ tag((c, s, p, r) => (
  <g {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_image = /*#__PURE__*/ tag((c, s, p, r) => (
  <image {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_line = /*#__PURE__*/ tag((c, s, p, r) => (
  <line {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_linearGradient = /*#__PURE__*/ tag((c, s, p, r) => (
  <linearGradient {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_marker = /*#__PURE__*/ tag((c, s, p, r) => (
  <marker {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_mask = /*#__PURE__*/ tag((c, s, p, r) => (
  <mask {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_path = /*#__PURE__*/ tag((c, s, p, r) => (
  <path {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_pattern = /*#__PURE__*/ tag((c, s, p, r) => (
  <pattern {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_polygon = /*#__PURE__*/ tag((c, s, p, r) => (
  <polygon {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_polyline = /*#__PURE__*/ tag((c, s, p, r) => (
  <polyline {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_radialGradient = /*#__PURE__*/ tag((c, s, p, r) => (
  <radialGradient {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_rect = /*#__PURE__*/ tag((c, s, p, r) => (
  <rect {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_stop = /*#__PURE__*/ tag((c, s, p, r) => (
  <stop {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_svg = /*#__PURE__*/ tag((c, s, p, r) => (
  <svg {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_text = /*#__PURE__*/ tag((c, s, p, r) => (
  <text {...r()} class={cls(c, p)} style={s(p)} />
));
export const __yak_tspan = /*#__PURE__*/ tag((c, s, p, r) => (
  <tspan {...r()} class={cls(c, p)} style={s(p)} />
));
