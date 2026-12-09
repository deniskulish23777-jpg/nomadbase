import { useEffect, useRef } from "react";
import type { City } from "./types/city";

interface ModalProps {
    city: City;
    onClose: () => void;
}

// Модальне вікно міста

export function CityModal({ city, onClose }: ModalProps) {
    const modalRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        modalRef.current?.showModal();
    }, []);

    return (
        <dialog
            ref={modalRef}
            onClose={onClose}
            onClick={(event) => {
                const modal = event.currentTarget;
                const rect = modal.getBoundingClientRect();

                if (
                    event.target === modal &&
                    (event.clientX < rect.left ||
                        event.clientX > rect.right ||
                        event.clientY < rect.top ||
                        event.clientY > rect.bottom)
                ) {
                    modal.close();
                }
            }}
        >
            <h2>{city.name}</h2>
            <p>{city.country}</p>
            <p>{city.region}</p>
            <p>{city.description}</p>

            <button onClick={() => modalRef.current?.close()}>Закрити</button>
        </dialog>
    );
}
