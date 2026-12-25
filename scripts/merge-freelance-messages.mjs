import fs from "node:fs";
import path from "node:path";

const dir = path.resolve("messages");
const copy = JSON.parse(fs.readFileSync(path.resolve("scripts/freelance-copy.json"), "utf8"));
const en = copy.en;
const ar = copy.ar;
const es = copy.es;

const applyNav = (messages, labels) => {
  messages.HomePage ??= {};
  messages.HomePage.header ??= {};
  messages.HomePage.aside ??= {};
  messages.MobileNav ??= {};
  Object.assign(messages.HomePage.header, labels);
  Object.assign(messages.HomePage.aside, labels);
  Object.assign(messages.MobileNav, labels);
};

for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".json"))) {
  const full = path.join(dir, file);
  const messages = JSON.parse(fs.readFileSync(full, "utf8"));
  const locale = file.replace(/\.json$/, "");
  const source = locale === "ar" ? ar : locale === "es" ? es : en;
  messages.Freelance = source.Freelance ?? en.Freelance;
  const labels = locale === "ar"
    ? { freelanceServices: ar.freelanceServices, freelanceProjects: ar.freelanceProjects }
    : locale === "es"
      ? { freelanceServices: es.freelanceServices, freelanceProjects: es.freelanceProjects }
      : { freelanceServices: en.freelanceServices, freelanceProjects: en.freelanceProjects };
  applyNav(messages, labels);
  fs.writeFileSync(full, `${JSON.stringify(messages, null, 2)}\n`);
}
