import { useEffect, useState } from "react";

function ProductModelPoster({ photo, message }) {
  return (
    <div className="product-model-stage">
      {photo && <img className="product-model-poster" src={photo.src} alt={photo.alt} decoding="async" />}
      <p className="product-model-status" role="status">{message}</p>
    </div>
  );
}

export function ProductModel({ loadModels, productId, photo, initialValues, initialVariant, controlsTarget }) {
  const [workspace, setWorkspace] = useState(null);

  useEffect(() => {
    let current = true;
    Promise.all([loadModels(), import("./ProductModelWorkspace.jsx")])
      .then(([models, { ProductModelWorkspace }]) => {
        if (current) setWorkspace({ config: models[productId], Component: ProductModelWorkspace });
      })
      .catch(() => {
        if (current) setWorkspace({});
      });
    return () => { current = false; };
  }, [loadModels, productId]);

  if (!workspace?.config) {
    return <ProductModelPoster photo={photo} message={workspace ? "La vista 3D no está disponible." : "Cargando vista 3D…"} />;
  }
  const { Component, config } = workspace;
  return <Component config={config} photo={photo} initialValues={initialValues} initialVariant={initialVariant} controlsTarget={controlsTarget} />;
}
