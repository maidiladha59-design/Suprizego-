"use client";

import { useEffect } from "react";
import { useLanguage } from "@/components/i18n/language-provider";

const ATTRS = ["placeholder", "aria-label", "alt", "title"] as const;
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

/**
 * Menerjemahkan teks tetap di seluruh halaman saat bahasa Inggris dipilih.
 * Teks asli disimpan supaya bisa dikembalikan; teks tulisan pengguna tidak ikut berubah karena tidak ada di kamus.
 */
export function PageTranslator() {
  const { lang } = useLanguage();

  useEffect(() => {
    const textOriginals = new WeakMap<Text, string>();
    const attrOriginals = new WeakMap<Element, Map<string, string>>();
    const touchedText = new Set<Text>();
    const touchedEls = new Set<Element>();
    let titleOriginal: string | undefined;
    let busy = false;
    let cancelled = false;
    let observer: MutationObserver | undefined;
    // Kamus diunduh hanya saat bahasa Inggris dipilih.
    let translate: (raw: string) => string | null = () => null;

    function applyText(node: Text) {
      if (lang !== "en") return;
      const parent = node.parentElement;
      if (!parent || SKIP.has(parent.tagName) || parent.closest("[data-no-translate]")) return;
      const current = node.nodeValue ?? "";
      const out = translate(current);
      if (out && out !== current) {
        if (!textOriginals.has(node)) textOriginals.set(node, current);
        touchedText.add(node);
        node.nodeValue = current.replace(current.trim(), out);
      }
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
      const tree = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node = tree.nextNode();
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) applyText(node as Text);
        else applyAttrs(node as Element);
        node = tree.nextNode();
      }
    }

    function applyTitle() {
      const current = document.title;
      const out = current ? translate(current) : null;
      if (out && out !== current) {
        titleOriginal ??= current;
        document.title = out;
      }
    }

    function restore() {
      if (titleOriginal !== undefined) document.title = titleOriginal;
      titleOriginal = undefined;
      for (const node of touchedText) {
        const original = textOriginals.get(node);
        if (original !== undefined) node.nodeValue = original;
      }
      for (const el of touchedEls) {
        for (const [attr, value] of attrOriginals.get(el) ?? []) el.setAttribute(attr, value);
      }
      touchedText.clear();
      touchedEls.clear();
    }

    if (lang !== "en") return restore;

    void import("@/lib/translate").then((dictionary) => {
      if (cancelled) return;
      translate = dictionary.translate;
      walk(document.body);
      applyTitle();
      observer = new MutationObserver((mutations) => {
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
    });
    return () => {
      cancelled = true;
      observer?.disconnect();
      restore();
    };
  }, [lang]);

  return null;
}
