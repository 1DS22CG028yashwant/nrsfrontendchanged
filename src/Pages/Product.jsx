// src/Pages/Product.jsx
import React, { useContext } from 'react';
import { useParams } from 'react-router-dom';
import { HomeContext } from '../Context/HomeContext';
import { Breadcrum } from '../Components/Breadcrums/Breadcrum';
import { ProductDisplay } from '../Components/ProductDisplay/ProductDisplay';
import { DescriptionBox } from '../Components/DescriptionBox/DescriptionBox';
import RelatedProducts from '../Components/Reviews/RelatedProducts'; // default import

export const Product = () => {
  const { all_product } = useContext(HomeContext);
  const { productId } = useParams();

  // find product by matching string ids (handles id or _id)
  const product = all_product.find((e) => {
    // e.id in your sample data is a string like "68723b0ef6de..."
    // productId from URL is also a string — compare as strings (not Number).
    if (!e) return false;
    const candidateIds = [e.id, e._id, e._id?._id, String(e._id)];
    return candidateIds.some(idVal => idVal && String(idVal) === String(productId));
  });

  // Debug log so you can inspect product object in console
  console.log('PRODUCT PAGE — product object (resolved):', product);

  // robust derivedCategory - handles multiple common shapes
  const derivedCategory =
    (product && typeof product.category === 'string' && product.category.trim()) ? product.category.trim() :
    (product && product.category && typeof product.category.name === 'string' && product.category.name.trim()) ? product.category.name.trim() :
    (product && Array.isArray(product.category) && product.category.length) ? String(product.category[0]).trim() :
    (product && Array.isArray(product.tags) && product.tags.length) ? String(product.tags[0]).trim() :
    null;

  return (
    <div className='product'>
      <Breadcrum product={product} />
      <ProductDisplay product={product} />
      <DescriptionBox />
      {/* show derived category for quick visual debug (remove later if you want) */}
      <div style={{ margin: '12px 0', fontSize: 13, color: '#444' }}>
        <strong>Derived category:</strong> {derivedCategory ?? '—'}
      </div>

      {/* Pass derived category and id to RelatedProducts */}
      <RelatedProducts
        category={derivedCategory}
        currentProductId={product ? (product._id || product.id) : null}
      />
    </div>
  );
};
