import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const rows = await query("SELECT * FROM recipes WHERE id = ?", [id]);

    if (!rows || rows.length === 0) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json(rows[0], { status: 200 });
  } catch (err) {
    console.error("GET ERROR:", err);
    return NextResponse.json(
      { error: "Error fetching recipe" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await req.json();
    const { name, description, ingredients, instructions, image_url } = body;

    const result: any = await query(
  "UPDATE recipes SET name=?, description=?, ingredients=?, instructions=?, image_url=? WHERE id=?",
  [name, description, ingredients, instructions, image_url, id] 
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }

    const rows = await query(
  "SELECT id, name, description, ingredients, instructions, image_url FROM recipes WHERE id = ?",
  [id]
);


    return NextResponse.json(rows[0], { status: 200 });

  } catch (err) {
    console.error("PUT ERROR:", err);
    return NextResponse.json(
      { error: "Error updating recipe" },
      { status: 500 }
    );
  }
}


export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const result: any = await query(
      "DELETE FROM recipes WHERE id = ?",
      [id]
    );

    if (!result || result.affectedRows === 0) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Deleted successfully" },
      { status: 200 }
    );

  } catch (err) {
    console.error("DELETE ERROR:", err);
    return NextResponse.json(
      { error: "Error deleting recipe" },
      { status: 500 }
    );
  }
}
