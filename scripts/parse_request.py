#!/usr/bin/env python3
"""Normaliza solicitudes de BUSCAR-TELEFONO sin afirmar datos no verificados."""
import argparse, json, re

BRANDS = ["samsung", "xiaomi", "redmi", "motorola", "apple", "honor", "oppo", "tecno", "infinix", "zte", "vivo", "realme", "google", "oneplus", "huawei", "nokia"]
SCENARIOS = ["tienda", "oficina", "centro comercial", "automóvil", "urbano", "residencial", "minimalista", "lujo", "escritorio"]

def parse(text):
    lower = text.lower()
    brand = next((b for b in BRANDS if re.search(r"\b" + re.escape(b) + r"\b", lower)), None)
    connectivity = "5G" if re.search(r"\b5\s*g\b", lower) else ("4G" if re.search(r"\b4\s*g\b", lower) else None)
    sim = "Dual SIM" if re.search(r"dual\s*sim|doble\s*sim", lower) else ("Single SIM" if re.search(r"single\s*sim|una\s*sim", lower) else None)
    storage_match = re.search(r"\b(\d{2,4})\s*(?:gb|giga(?:bytes?)?)\b", lower)
    quantity_match = re.search(r"(?:cantidad|fotos?|imágenes?|imagenes?)\s*[:=]?\s*(\d+)\b", lower)
    colors = []
    color_words = ["negro", "negra", "azul", "silver", "plateado", "plateada", "blanco", "blanca", "verde", "rosa", "dorado", "gris", "morado", "violeta"]
    for color in color_words:
        if re.search(r"\b" + color + r"\b", lower) and color not in colors:
            colors.append(color)
    scenarios = [s for s in SCENARIOS if s in lower]
    return {
        "raw": text,
        "brand_hint": brand,
        "connectivity_hint": connectivity,
        "sim_hint": sim,
        "storage_hint_gb": int(storage_match.group(1)) if storage_match else None,
        "colors_requested": colors,
        "quantity_hint": int(quantity_match.group(1)) if quantity_match else None,
        "scenarios_hints": scenarios,
        "needs_identity_verification": not bool(brand),
        "verification_note": "Pistas extraídas del texto; confirmar todo con fuentes oficiales antes de generar."
    }

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--text", required=True)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    result = parse(args.text)
    print(json.dumps(result, ensure_ascii=False, indent=2))
