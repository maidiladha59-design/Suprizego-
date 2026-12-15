"use client";

import { useEffect } from "react";
import { useLanguage } from "@/components/i18n/language-provider";
import { READER_EN } from "@/lib/reader-en";
import { SITE_EN, SITE_EN_PATTERNS } from "@/lib/site-en";
import { SITE_EN_2, translateDynamic } from "@/lib/site-en-2";

const ATTRS = ["placeholder", "aria-label", "alt", "title"] as const;
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

function translate(raw: string): string | null {
  const key = raw.replace(/\s+/g, " ").trim();
  if (!key) return null;
  const hit = SITE_EN[key] ?? SITE_EN_2[key] ?? READER_EN[key] ?? translateDynamic(key);
  if (hit) return hit;
  for (const [pattern, to] of SITE_EN_PATTERNS) if (pattern.test(key)) return key.replace(pattern, to);
  return null;
}

/**
 * Menerjemahkan teks tetap di seluruh halaman saat bahasa Inggris dipilih.
 * Teks asli disimpan supaya bisa dikembalikan; teks tulisan pengguna tidak ikut berubah karena tidak ada di kamus.
 */
type Field = HTMLInputElement | HTMLTextAreaElement;

/** Terjemahkan isi kolom per baris supaya paragraf tidak tergabung. */
function translateValue(value: string): string {
  return value
    .split("\n")
    .map((line) => {
      const out = line.trim() ? translate(line) : null;
      return out ? line.replace(line.trim(), () => out) : line;
    })
    .join("\n");
}

function isTextField(el: Element): el is Field {
  if (el instanceof HTMLTextAreaElement) return true;
  return el instanceof HTMLInputElement && el.type === "text";
}

/** Set lewat setter bawaan + event input, supaya state React ikut berubah. */
function setFieldValue(el: Field, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Kolom yang sudah diketik pengguna tidak boleh diubah lagi. */
const userEdited = new WeakSet<EventTarget>();

export function PageTranslator() {
  const { lang } = useLanguage();

  useEffect(() => {
    const markEdited = (e: Event) => {
      if (e.isTrusted && e.target) userEdited.add(e.target);
    };
    document.addEventListener("input", markEdited, true);
    return () => document.removeEventListener("input", markEdited, true);
  }, []);

  useEffect(() => {
    const fields = new Map<Field, { original: string; translated: string }>();
    let timer: number | undefined;
    const textOriginals = new WeakMap<Text, string>();
    const attrOriginals = new WeakMap<Element, Map<string, string>>();
    const touchedText = new Set<Text>();
    const touchedEls = new Set<Element>();
    let busy = false;

    function applyText(node: Text) {
      if (lang !== "en") return;
      const parent = node.parentElement;
      if (!parent || SKIP.has(parent.tagName) || parent.closest("[data-no-translate]")) return;
      const current = node.nodeValue ?? "";
      const out = translate(current);
      if (out && out !== current) {
        textOriginals.set(node, current);
        touchedText.add(node);
        node.nodeValue = current.replace(current.trim(), out);
      }
    }

    function applyValue(el: Element) {
      if (lang !== "en" || !isTextField(el) || el.closest("[data-no-translate]")) return;
      if (userEdited.has(el) || el === document.activeElement || !el.value) return;
      const original = el.value;
      const out = translateValue(original);
      if (out === original || (el.maxLength > 0 && out.length > el.maxLength)) return;
      fields.set(el, { original, translated: out });
      setFieldValue(el, out);
    }

    // Isi kolom bisa berganti tanpa mutasi DOM (mis. ganti momen), jadi dipindai ulang setelah klik.
    function rescanFields() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => document.querySelectorAll("input, textarea").forEach(applyValue), 80);
    }

    function applyAttrs(el: Element) {
      if (lang !== "en" || el.closest("[data-no-translate]")) return;
      for (const attr of ATTRS) {
        const value = el.getAttribute(attr);
        if (!value) continue;
        const out = translate(value);
        if (out && out !== value) {
          let map = attrOriginals.get(el);
          if (!map) attrOriginals.set(el, (map = new Map()));
          if (!map.has(attr)) map.set(attr, value);
          touchedEls.add(el);
          el.setAttribute(attr, out);
        }
      }
    }

    function walk(root: Node) {
      if (root.nodeType === Node.TEXT_NODE) return applyText(root as Text);
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      applyAttrs(root as Element);
      applyValue(root as Element);
      const tree = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node = tree.nextNode();
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) applyText(node as Text);
        else {
          applyAttrs(node as Element);
          applyValue(node as Element);
        }
        node = tree.nextNode();
      }
    }

    function restore() {
      for (const node of touchedText) {
        const original = textOriginals.get(node);
        if (original !== undefined) node.nodeValue = original;
      }
      for (const el of touchedEls) {
        for (const [attr, value] of attrOriginals.get(el) ?? []) el.setAttribute(attr, value);
      }
      for (const [el, { original, translated }] of fields) {
        if (el.isConnected && el.value === translated) setFieldValue(el, original);
      }
      fields.clear();
      touchedText.clear();
      touchedEls.clear();
    }

    if (lang !== "en") return restore;

    walk(document.body);
    rescanFields();
    document.addEventListener("click", rescanFields, true);
    document.addEventListener("change", rescanFields, true);
    const observer = new MutationObserver((mutations) => {
      if (busy) return;
      busy = true;
      for (const m of mutations) {
        if (m.type === "characterData") applyText(m.target as Text);
        else if (m.type === "attributes") applyAttrs(m.target as Element);
        else m.addedNodes.forEach((n) => walk(n));
      }
      busy = false;
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("click", rescanFields, true);
      document.removeEventListener("change", rescanFields, true);
      restore();
    };
  }, [lang]);

  return null;
}
