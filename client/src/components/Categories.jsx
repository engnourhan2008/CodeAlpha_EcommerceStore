
import { ArrowUpRight } from 'lucide-react';
import './Categories.css';

const categories = [
  {
    id: 1,
    name: 'Fashion',
    subtitle: 'Timeless wardrobe essentials',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=80',
  },
  {
    id: 2,
    name: 'Beauty',
    subtitle: 'Your everyday beauty ritual',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&q=80',
  },
  {
    id: 3,
    name: 'Accessories',
    subtitle: 'The perfect finishing touch',
    image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700&q=80',
  },
  {
    id: 4,
    name: 'Home & Living',
    subtitle: 'Make every space beautiful',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&q=80',
  },
];

function Categories() {
  return (
    <section className="categories-section">
      <div className="container">

        <div className="section-heading">
          <div>
            <span className="section-label">EXPLORE OUR WORLD</span>
            <h2>Shop by Category</h2>
          </div>

          <a href="/shop" className="view-all-link">
            View All <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="categories-grid">
          {categories.map((category) => (
            <a
              href={`/shop?category=${category.id}`}
              className="category-card"
              key={category.id}
            >
              <img src={category.image} alt={category.name} />

              <div className="category-overlay">
                <div>
                  <h3>{category.name}</h3>
                  <p>{category.subtitle}</p>
                </div>

                <span className="category-arrow">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Categories;
