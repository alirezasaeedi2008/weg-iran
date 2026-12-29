import { Hero } from '../components/home/Hero';
import { SmartSearch } from '../components/home/SmartSearch';
import {
  ArticlesSection,
  BrandsSection,
  CategoriesSection,
  FeaturedProducts,
  SolutionsSection,
} from '../components/home/Sections';

export default function HomePage() {
  return (
    <>
      <Hero />
      <SmartSearch />
      <CategoriesSection />
      <FeaturedProducts />
      <BrandsSection />
      <SolutionsSection />
      <ArticlesSection />
    </>
  );
}
