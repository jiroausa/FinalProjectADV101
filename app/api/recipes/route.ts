import { NextResponse } from 'next/server';
import { query } from 'lib/db.js';

export async function GET() {
  try {
    const recipes = await query('SELECT * FROM recipes ORDER BY created_at DESC');
    return NextResponse.json(recipes);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error fetching recipes' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, ingredients, instructions, image_url } = body;

    const result = await query(
      'INSERT INTO recipes (name, description, ingredients, instructions, image_url) VALUES (?, ?, ?, ?, ?)',
      [name, description, ingredients, instructions, image_url]
    );

    const [recipe] = await query('SELECT * FROM recipes WHERE id = ?', [result.insertId]);

    return NextResponse.json(recipe, { status: 201 });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Error creating recipe' }, { status: 500 });
  }
}
