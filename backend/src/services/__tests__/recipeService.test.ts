// Mock database module
jest.mock('../../config/database', () => ({
    query: jest.fn()
}));

import { query } from '../../config/database';
import * as recipeService from '../recipeService';

const mockQuery = query as jest.MockedFunction<typeof query>;

describe('recipeService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createRecipe - Tarif Ekleme Senaryosu', () => {
        it('yeni bir tarif başarıyla oluşturulmalı', async () => {
            const mockCreatedRecipe = {
                recipe_id: 'new-recipe-1',
                title: 'Mercimek Çorbası',
                description: 'Lezzetli mercimek çorbası',
                author_id: 'user-1',
                category_id: 'cat-corba',
                ingredients: JSON.stringify([
                    { name: 'Kırmızı Mercimek', amount: '1 su bardağı' },
                    { name: 'Soğan', amount: '1 adet' },
                    { name: 'Havuç', amount: '1 adet' }
                ]),
                steps: JSON.stringify([
                    { order: 1, description: 'Mercimekleri yıkayın' },
                    { order: 2, description: 'Sebzelerle birlikte haşlayın' },
                    { order: 3, description: 'Blender ile çekin' }
                ]),
                image: 'https://example.com/mercimek.jpg',
                prep_time: 30,
                status: 'pending',
                created_at: new Date(),
                updated_at: new Date()
            };

            const mockAuthor = { name: 'Test Şef' };

            // INSERT query returns the created recipe
            mockQuery.mockResolvedValueOnce({ rows: [mockCreatedRecipe], rowCount: 1 } as any);
            // Author name query
            mockQuery.mockResolvedValueOnce({ rows: [mockAuthor], rowCount: 1 } as any);

            const result = await recipeService.createRecipe({
                title: 'Mercimek Çorbası',
                description: 'Lezzetli mercimek çorbası',
                authorId: 'user-1',
                categoryId: 'cat-corba',
                ingredients: [
                    { name: 'Kırmızı Mercimek', amount: '1 su bardağı' },
                    { name: 'Soğan', amount: '1 adet' },
                    { name: 'Havuç', amount: '1 adet' }
                ],
                steps: [
                    { order: 1, description: 'Mercimekleri yıkayın' },
                    { order: 2, description: 'Sebzelerle birlikte haşlayın' },
                    { order: 3, description: 'Blender ile çekin' }
                ],
                image: 'https://example.com/mercimek.jpg',
                prepTime: 30
            });

            // Verify INSERT query was called
            expect(mockQuery).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO recipes'),
                expect.arrayContaining(['Mercimek Çorbası'])
            );

            // Verify result
            expect(result.id).toBe('new-recipe-1');
            expect(result.title).toBe('Mercimek Çorbası');
            expect(result.authorName).toBe('Test Şef');
        });

        it('kategori olmadan da tarif eklenebilmeli', async () => {
            const mockCreatedRecipe = {
                recipe_id: 'new-recipe-2',
                title: 'Basit Salata',
                description: 'Hafif salata',
                author_id: 'user-1',
                category_id: null,  // Kategori yok
                ingredients: JSON.stringify([{ name: 'Domates', amount: '2 adet' }]),
                steps: JSON.stringify([{ order: 1, description: 'Doğrayın' }]),
                image: null,
                prep_time: null,
                status: 'pending',
                created_at: new Date(),
                updated_at: new Date()
            };

            const mockAuthor = { name: 'Test Kullanıcı' };

            mockQuery.mockResolvedValueOnce({ rows: [mockCreatedRecipe], rowCount: 1 } as any);
            mockQuery.mockResolvedValueOnce({ rows: [mockAuthor], rowCount: 1 } as any);

            const result = await recipeService.createRecipe({
                title: 'Basit Salata',
                description: 'Hafif salata',
                authorId: 'user-1',
                ingredients: [{ name: 'Domates', amount: '2 adet' }],
                steps: [{ order: 1, description: 'Doğrayın' }]
            });

            expect(result.id).toBe('new-recipe-2');
            expect(result.title).toBe('Basit Salata');
            expect(result.categoryName).toBeNull();
        });
    });
});
