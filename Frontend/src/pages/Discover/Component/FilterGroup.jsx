import { useId } from "react";

import "./FilterGroup.css";

function FilterGroup({
    title,
    isOpen,
    onToggle,
    children,
}) {
    const bodyId = useId();

    return (
        <section className="filter-group">

            <button
                type="button"
                className="filter-group-header"
                onClick={onToggle}
                aria-expanded={isOpen}
                aria-controls={bodyId}
            >
                <span>{title}</span>

                <span
                    aria-hidden="true"
                    className={
                        isOpen
                        ? "arrow open"
                        : "arrow"
                    }
                >
                    ▾
                </span>
            </button>

            {isOpen && (
                <div id={bodyId} className="filter-group-body">
                    {children}
                </div>
            )}

        </section>
    );
}

export default FilterGroup;
