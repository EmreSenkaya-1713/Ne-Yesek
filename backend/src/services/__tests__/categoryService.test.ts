// Mock database module
jest.mock('../../config/database', () => ({
    query: jest.fn()
}));

import { query } from '../../config/database';
import * as categoryService from '../categoryService';

const mockQuery = query as jest.MockedFunction<typeof query>;

describe('categoryService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getAllCategories - Kategori Listeleme Senaryosu', () => {
        it('tüm kategoriler başarıyla listelenmeli', async () => {
            const mockCategories = [
                {
                    category_id: 'cat-1',
                    name: 'Çorbalar',
                    description: 'Sıcak çorbalar',
                    icon: '🍲'
                },
                {
                    category_id: 'cat-2',
                    name: 'Ana Yemekler',
                    description: 'Et ve tavuk yemekleri',
                    icon: '🍖'
                },
                {
                    category_id: 'cat-3',
                    name: 'Tatlılar',
                    description: 'Tatlı çeşitleri',
                    icon: '🍰'
                }
            ];

            mockQuery.mockResolvedValueOnce({ rows: mockCategories, rowCount: 3 } as any);

            const result = await categoryService.getAllCategories();

            // Verify query was called
            expect(mockQuery).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM categories')
            );

            // Verify results
            expect(result).toHaveLength(3);
            expect(result[0].id).toBe('cat-1');
            expect(result[0].name).toBe('Çorbalar');
            expect(result[0].icon).toBe('🍲');
            expect(result[1].name).toBe('Ana Yemekler');
            expect(result[2].name).toBe('Tatlılar');
        });

        it('kategori yoksa boş dizi dönmeli', async () => {
            mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

            const result = await categoryService.getAllCategories();

            expect(result).toHaveLength(0);
            expect(result).toEqual([]);
        });
    });

    describe('getRecipesByCategory - Kategoriye Göre Tarif Listeleme', () => {
        it('belirli kategorideki tarifler listelenmeli', async () => {
            const mockRecipes = [
                {
                    recipe_id: 'recipe-1',
                    title: 'Mercimek Çorbası',
                    category_id: 'cat-1',
                    category_name: 'Çorbalar',
                    author_name: 'Şef Ali'
                },
                {
                    recipe_id: 'recipe-2',
                    title: 'Ezogelin Çorbası',
                    category_id: 'cat-1',
                    category_name: 'Çorbalar',
                    author_name: 'Şef Ayşe'
                }
            ];

            mockQuery.mockResolvedValueOnce({ rows: mockRecipes, rowCount: 2 } as any);

            const result = await categoryService.getRecipesByCategory('cat-1');

            // Verify query was called with category ID
            expect(mockQuery).toHaveBeenCalledWith(
                expect.stringContaining('WHERE r.category_id = $1'),
                ['cat-1']
            );

            // Verify results
            expect(result).toHaveLength(2);
            expect(result[0].title).toBe('Mercimek Çorbası');
            expect(result[1].title).toBe('Ezogelin Çorbası');
        });

        it('kategoride tarif yoksa boş dizi dönmeli', async () => {
            mockQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

            const result = await categoryService.getRecipesByCategory('cat-empty');

            expect(result).toHaveLength(0);
        });
    });
});
