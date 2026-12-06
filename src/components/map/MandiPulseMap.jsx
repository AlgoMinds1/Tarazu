"use client";
import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function getMarkerColor(z) {
    if (z >= 1.8)
        return "#C25A48"; // coral (glut)
    if (z <= -0.3)
        return "#4B8B52"; // lime (demand pull)
    return "#348073"; // teal (normal)
}

/**
 * Interactive Leaflet map plotting Maharashtra mandis by lat/lng
 * with arrival anomaly z-score markers.
 */
export default function MandiPulseMap({ mandis, selectedCrop, onSelectMandi }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const layerGroupRef = useRef(null);
    const onSelectRef = useRef(onSelectMandi);
    onSelectRef.current = onSelectMandi;

    useEffect(() => {
        if (!containerRef.current || mapRef.current)
            return;

        const map = L.map(containerRef.current, {
            center: [19.4, 74.6],
            zoom: 7,
            zoomControl: true,
            scrollWheelZoom: false,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 18,
        }).addTo(map);

        const group = L.layerGroup().addTo(map);
        mapRef.current = map;
        layerGroupRef.current = group;

        const coords = mandis
            .filter((m) => typeof m.lat === "number" && typeof m.lng === "number")
            .map((m) => [m.lat, m.lng]);
        if (coords.length > 0) {
            map.fitBounds(coords, { padding: [44, 44], maxZoom: 9 });
        }

        return () => {
            map.remove();
            mapRef.current = null;
            layerGroupRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const group = layerGroupRef.current;
        if (!group)
            return;

        group.clearLayers();

        mandis.forEach((m) => {
            if (typeof m.lat !== "number" || typeof m.lng !== "number")
                return;

            const z = m.arrivalsAnomalyZ?.[selectedCrop] ?? 0;
            const isGlut = z >= 1.8;
            const color = getMarkerColor(z);
            const statusLabel = z >= 1.8 ? "Heavy Supply" : z <= -0.3 ? "Low Supply" : "Normal";

            // Outer halo
            L.circleMarker([m.lat, m.lng], {
                radius: isGlut ? 20 : 13,
                color,
                weight: 0,
                fillColor: color,
                fillOpacity: isGlut ? 0.24 : 0.16,
                interactive: false,
            }).addTo(group);

            // Inner clickable node
            const marker = L.circleMarker([m.lat, m.lng], {
                radius: 7,
                color: "#ffffff",
                weight: 2,
                fillColor: color,
                fillOpacity: 0.95,
            }).addTo(group);

            marker.bindTooltip(`${m.name} · ${statusLabel}`, {
                permanent: true,
                direction: "right",
                offset: [10, 0],
                className: "mandi-map-label",
            });

            marker.on("click", () => {
                onSelectRef.current?.(m);
            });
        });
    }, [mandis, selectedCrop]);

    return (
        <div
            ref={containerRef}
            className="relative z-0 h-[340px] w-full overflow-hidden rounded-xl border border-[var(--line)]"
        />
    );
}
