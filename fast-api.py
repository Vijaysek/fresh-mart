from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from uuid import uuid4
from datetime import datetime, timezone

# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Fresh Mart API",
    description="Advanced Grocery Shopping Backend",
    version="2.1"
)

# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
allow_origins=[
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:5501",
    "http://localhost:5501",
    "http://127.0.0.1:5502",
    "http://localhost:5502",
],

# ==========================================
# PYDANTIC MODELS
# ==========================================

class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    price: float = Field(gt=0)
    category: str = Field(min_length=2)
    stock: int = Field(ge=0)
    description: str = ""
    image_url: Optional[str] = None
    unit: str = "1 piece"


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    price: Optional[float] = Field(default=None, gt=0)
    category: Optional[str] = None
    stock: Optional[int] = Field(default=None, ge=0)
    description: Optional[str] = None
    image_url: Optional[str] = None
    unit: Optional[str] = None
    is_active: Optional[bool] = None


class CartAdd(BaseModel):
    product_id: str
    quantity: int = Field(gt=0, le=100)


class CartUpdate(BaseModel):
    quantity: int = Field(gt=0, le=100)


class CouponApply(BaseModel):
    code: str


class CheckoutRequest(BaseModel):
    customer_name: str = Field(min_length=2)
    phone: str = Field(min_length=10, max_length=15)
    delivery_address: str = Field(min_length=5)


# ==========================================
# PRODUCT DATABASE
# TEMPORARY IN-MEMORY STORAGE
# ==========================================

products = {
    "1": {"id": 1, "name": "Apple", "category": "Fruits", "price": 180, "stock": 50, "unit": "1 kg"},
    "2": {"id": 2, "name": "Banana", "category": "Fruits", "price": 50, "stock": 100, "unit": "1 dozen"},
    "3": {"id": 3, "name": "Orange", "category": "Fruits", "price": 90, "stock": 60, "unit": "1 kg"},
    "4": {"id": 4, "name": "Mango", "category": "Fruits", "price": 120, "stock": 40, "unit": "1 kg"},
    "5": {"id": 5, "name": "Grapes", "category": "Fruits", "price": 100, "stock": 45, "unit": "1 kg"},
    "6": {"id": 6, "name": "Watermelon", "category": "Fruits", "price": 40, "stock": 30, "unit": "1 kg"},
    "7": {"id": 7, "name": "Papaya", "category": "Fruits", "price": 60, "stock": 35, "unit": "1 kg"},
    "8": {"id": 8, "name": "Pineapple", "category": "Fruits", "price": 70, "stock": 25, "unit": "1 piece"},
    "9": {"id": 9, "name": "Pomegranate", "category": "Fruits", "price": 160, "stock": 30, "unit": "1 kg"},
    "10": {"id": 10, "name": "Guava", "category": "Fruits", "price": 70, "stock": 40, "unit": "1 kg"},
    "11": {"id": 11, "name": "Strawberry", "category": "Fruits", "price": 180, "stock": 20, "unit": "250 g"},
    "12": {"id": 12, "name": "Kiwi", "category": "Fruits", "price": 200, "stock": 25, "unit": "3 pieces"},
    "13": {"id": 13, "name": "Dragon Fruit", "category": "Fruits", "price": 120, "stock": 20, "unit": "1 piece"},
    "14": {"id": 14, "name": "Pear", "category": "Fruits", "price": 150, "stock": 25, "unit": "1 kg"},
    "15": {"id": 15, "name": "Peach", "category": "Fruits", "price": 180, "stock": 20, "unit": "500 g"},
    "16": {"id": 16, "name": "Cherry", "category": "Fruits", "price": 250, "stock": 15, "unit": "250 g"},
    "17": {"id": 17, "name": "Sweet Lime", "category": "Fruits", "price": 80, "stock": 40, "unit": "1 kg"},
    "18": {"id": 18, "name": "Lemon", "category": "Fruits", "price": 60, "stock": 50, "unit": "500 g"},
    "19": {"id": 19, "name": "Coconut", "category": "Fruits", "price": 35, "stock": 50, "unit": "1 piece"},
    "20": {"id": 20, "name": "Custard Apple", "category": "Fruits", "price": 100, "stock": 25, "unit": "1 kg"},
    "21": {"id": 21, "name": "Muskmelon", "category": "Fruits", "price": 50, "stock": 30, "unit": "1 kg"},
    "22": {"id": 22, "name": "Sapota", "category": "Fruits", "price": 70, "stock": 35, "unit": "1 kg"},
    "23": {"id": 23, "name": "Jackfruit", "category": "Fruits", "price": 90, "stock": 20, "unit": "1 kg"},
    "24": {"id": 24, "name": "Avocado", "category": "Fruits", "price": 180, "stock": 20, "unit": "1 piece"},
    "25": {"id": 25, "name": "Plum", "category": "Fruits", "price": 160, "stock": 20, "unit": "500 g"},
    "26": {"id": 26, "name": "Blueberry", "category": "Fruits", "price": 220, "stock": 15, "unit": "125 g"},
    "27": {"id": 27, "name": "Raspberry", "category": "Fruits", "price": 250, "stock": 15, "unit": "125 g"},
    "28": {"id": 28, "name": "Black Grapes", "category": "Fruits", "price": 110, "stock": 30, "unit": "1 kg"},
    "29": {"id": 29, "name": "Green Grapes", "category": "Fruits", "price": 100, "stock": 30, "unit": "1 kg"},
    "30": {"id": 30, "name": "Tender Coconut", "category": "Fruits", "price": 45, "stock": 40, "unit": "1 piece"},
    "31": {"id": 31, "name": "Amla", "category": "Fruits", "price": 80, "stock": 30, "unit": "500 g"},
    "32": {"id": 32, "name": "Jamun", "category": "Fruits", "price": 120, "stock": 20, "unit": "500 g"},
    "33": {"id": 33, "name": "Red Apple", "category": "Fruits", "price": 200, "stock": 40, "unit": "1 kg"},
    "34": {"id": 34, "name": "Green Apple", "category": "Fruits", "price": 220, "stock": 35, "unit": "1 kg"},
    "35": {"id": 35, "name": "Kashmir Apple", "category": "Fruits", "price": 190, "stock": 30, "unit": "1 kg"},
    "36": {"id": 36, "name": "Alphonso Mango", "category": "Fruits", "price": 250, "stock": 25, "unit": "1 kg"},
    "37": {"id": 37, "name": "Kesar Mango", "category": "Fruits", "price": 180, "stock": 30, "unit": "1 kg"},
    "38": {"id": 38, "name": "Banganapalli Mango", "category": "Fruits", "price": 140, "stock": 35, "unit": "1 kg"},
    "39": {"id": 39, "name": "Totapuri Mango", "category": "Fruits", "price": 90, "stock": 30, "unit": "1 kg"},
    "40": {"id": 40, "name": "Black Plum", "category": "Fruits", "price": 170, "stock": 20, "unit": "500 g"},
    "41": {"id": 41, "name": "Green Pear", "category": "Fruits", "price": 160, "stock": 25, "unit": "1 kg"},
    "42": {"id": 42, "name": "Red Pear", "category": "Fruits", "price": 180, "stock": 20, "unit": "1 kg"},
    "43": {"id": 43, "name": "Red Dragon Fruit", "category": "Fruits", "price": 150, "stock": 20, "unit": "1 piece"},
    "44": {"id": 44, "name": "White Dragon Fruit", "category": "Fruits", "price": 130, "stock": 20, "unit": "1 piece"},
    "45": {"id": 45, "name": "Green Kiwi", "category": "Fruits", "price": 180, "stock": 25, "unit": "3 pieces"},
    "46": {"id": 46, "name": "Yellow Kiwi", "category": "Fruits", "price": 250, "stock": 20, "unit": "3 pieces"},
    "47": {"id": 47, "name": "Red Grapes", "category": "Fruits", "price": 130, "stock": 25, "unit": "1 kg"},
    "48": {"id": 48, "name": "Seedless Grapes", "category": "Fruits", "price": 150, "stock": 25, "unit": "1 kg"},
    "49": {"id": 49, "name": "Blackberry", "category": "Fruits", "price": 240, "stock": 15, "unit": "125 g"},
    "50": {"id": 50, "name": "Mulberry", "category": "Fruits", "price": 180, "stock": 15, "unit": "250 g"},
    "51": {"id": 51, "name": "Persimmon", "category": "Fruits", "price": 220, "stock": 15, "unit": "500 g"},
    "52": {"id": 52, "name": "Fig", "category": "Fruits", "price": 200, "stock": 20, "unit": "500 g"},
    "53": {"id": 53, "name": "Fresh Dates", "category": "Fruits", "price": 180, "stock": 20, "unit": "500 g"},
    "54": {"id": 54, "name": "Red Banana", "category": "Fruits", "price": 70, "stock": 40, "unit": "1 dozen"},
    "55": {"id": 55, "name": "Yelakki Banana", "category": "Fruits", "price": 80, "stock": 40, "unit": "1 dozen"},
    "56": {"id": 56, "name": "Nendran Banana", "category": "Fruits", "price": 65, "stock": 35, "unit": "1 kg"},
    "57": {"id": 57, "name": "Thai Guava", "category": "Fruits", "price": 120, "stock": 25, "unit": "1 kg"},
    "58": {"id": 58, "name": "Red Guava", "category": "Fruits", "price": 100, "stock": 25, "unit": "1 kg"},
    "59": {"id": 59, "name": "Kinnow", "category": "Fruits", "price": 90, "stock": 30, "unit": "1 kg"},
    "60": {"id": 60, "name": "Mandarin", "category": "Fruits", "price": 120, "stock": 25, "unit": "1 kg"},
    "61": {"id": 61, "name": "Grapefruit", "category": "Fruits", "price": 140, "stock": 20, "unit": "1 piece"},
    "62": {"id": 62, "name": "Passion Fruit", "category": "Fruits", "price": 180, "stock": 20, "unit": "500 g"},
    "63": {"id": 63, "name": "Kiwi Berry", "category": "Fruits", "price": 250, "stock": 10, "unit": "125 g"},
    "64": {"id": 64, "name": "Rambutan", "category": "Fruits", "price": 180, "stock": 20, "unit": "500 g"},
    "65": {"id": 65, "name": "Mangosteen", "category": "Fruits", "price": 300, "stock": 10, "unit": "500 g"},
    "66": {"id": 66, "name": "Longan", "category": "Fruits", "price": 220, "stock": 15, "unit": "500 g"},
    "67": {"id": 67, "name": "Lychee", "category": "Fruits", "price": 160, "stock": 20, "unit": "500 g"},
    "68": {"id": 68, "name": "Star Fruit", "category": "Fruits", "price": 100, "stock": 20, "unit": "500 g"},
    "69": {"id": 69, "name": "Wood Apple", "category": "Fruits", "price": 50, "stock": 20, "unit": "1 piece"},
    "70": {"id": 70, "name": "Indian Gooseberry", "category": "Fruits", "price": 80, "stock": 30, "unit": "500 g"},
    "71": {"id": 71, "name": "Indian Jujube", "category": "Fruits", "price": 60, "stock": 30, "unit": "500 g"},
    "72": {"id": 72, "name": "Rose Apple", "category": "Fruits", "price": 100, "stock": 20, "unit": "500 g"},
    "73": {"id": 73, "name": "Ice Apple", "category": "Fruits", "price": 60, "stock": 30, "unit": "500 g"},
    "74": {"id": 74, "name": "Breadfruit", "category": "Fruits", "price": 100, "stock": 15, "unit": "1 kg"},
    "75": {"id": 75, "name": "Raw Mango", "category": "Fruits", "price": 70, "stock": 30, "unit": "1 kg"},
    "76": {"id": 76, "name": "Sweet Tamarind", "category": "Fruits", "price": 120, "stock": 20, "unit": "500 g"},
    "77": {"id": 77, "name": "Golden Berries", "category": "Fruits", "price": 220, "stock": 15, "unit": "125 g"},
    "78": {"id": 78, "name": "Dried Apricot", "category": "Fruits", "price": 180, "stock": 20, "unit": "250 g"},
    "79": {"id": 79, "name": "Dried Figs", "category": "Fruits", "price": 220, "stock": 20, "unit": "250 g"},
    "80": {"id": 80, "name": "Prunes", "category": "Fruits", "price": 200, "stock": 15, "unit": "250 g"},
}

# Activate initial products and add default fields.
for product_id, product in products.items():
    product["is_active"] = True
    product.setdefault("description", f"Fresh quality {product['name']}")
    product.setdefault("image_url", None)

next_product_id = 81

# ==========================================
# CART AND ORDER STORAGE
# ==========================================

cart = {}
orders = {}

coupons = {
    "FRESH10": {
        "percent": 10,
        "max_discount": 150,
        "minimum_order": 100
    },
    "WELCOME30": {
        "percent": 30,
        "max_discount": 150,
        "minimum_order": 300
    }
}

# ==========================================
# HELPER FUNCTIONS
# ==========================================

def get_active_product(product_id: str):

    product = products.get(str(product_id))

    if not product or not product["is_active"]:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


def calculate_cart():

    items = []
    subtotal = 0

    for product_id, item in cart.items():

        # Coupon is metadata, not a cart product.
        if product_id == "_coupon":
            continue

        line_total = round(
            item["price"] * item["quantity"], 2
        )

        items.append({
            "product_id": product_id,
            "name": item["name"],
            "price": item["price"],
            "quantity": item["quantity"],
            "subtotal": line_total
        })

        subtotal += line_total

    subtotal = round(subtotal, 2)

    discount = 0
    coupon_code = cart.get("_coupon")

    if coupon_code:

        coupon = coupons.get(coupon_code)

        if coupon and subtotal >= coupon["minimum_order"]:

            discount = min(
                subtotal * coupon["percent"] / 100,
                coupon["max_discount"]
            )

        else:
            # Remove coupon if cart no longer qualifies.
            cart.pop("_coupon", None)
            coupon_code = None

    discount = round(discount, 2)

    return {
        "items": items,
        "subtotal": subtotal,
        "coupon": coupon_code,
        "discount": discount,
        "total": round(subtotal - discount, 2)
    }


# ==========================================
# HOME AND HEALTH APIs
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to Fresh Mart",
        "version": "2.1",
        "documentation": "/docs"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "application": "Fresh Mart"
    }


# ==========================================
# PRODUCT MANAGEMENT
# ==========================================

# Display all products with filters and pagination.

@app.get("/products")
def get_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = Query(default=None, ge=0),
    max_price: Optional[float] = Query(default=None, ge=0),
    in_stock: bool = False,
    sort_by: str = Query(default="name", pattern="^(name|price)$"),
    order: str = Query(default="asc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100)
):

    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=400,
                detail="Minimum price cannot exceed maximum price"
            )

    result = []

    for product_id, product in products.items():

        if not product["is_active"]:
            continue

        result.append({
            **product,
            "id": product_id
        })

    if search:

        result = [
            p for p in result
            if search.lower() in p["name"].lower()
        ]

    if category:

        result = [
            p for p in result
            if p["category"].lower() == category.lower()
        ]

    if min_price is not None:

        result = [
            p for p in result
            if p["price"] >= min_price
        ]

    if max_price is not None:

        result = [
            p for p in result
            if p["price"] <= max_price
        ]

    if in_stock:

        result = [
            p for p in result
            if p["stock"] > 0
        ]

    result.sort(
        key=lambda p: (
            p[sort_by].lower()
            if sort_by == "name"
            else p[sort_by]
        ),
        reverse=(order == "desc")
    )

    total_items = len(result)
    start = (page - 1) * page_size

    return {
        "page": page,
        "page_size": page_size,
        "total_items": total_items,
        "total_pages": (
            total_items + page_size - 1
        ) // page_size,
        "products": result[start:start + page_size]
    }


# Search products.

@app.get("/search")
def search_products(name: str):

    results = {
        product_id: product
        for product_id, product in products.items()
        if product["is_active"]
        and name.lower() in product["name"].lower()
    }

    return results


# Get one product.

@app.get("/products/{product_id}")
def get_product(product_id: str):

    product = get_active_product(product_id)

    return {
        **product,
        "id": str(product_id)
    }


# Add a new product.

@app.post("/products", status_code=201)
def add_product(data: ProductCreate):

    global next_product_id

    for product in products.values():

        if (
            product["name"].lower() == data.name.strip().lower()
            and product["is_active"]
        ):

            raise HTTPException(
                status_code=409,
                detail="Product already exists"
            )

    product_id = str(next_product_id)
    next_product_id += 1

    new_product = data.model_dump()

    new_product["name"] = data.name.strip()
    new_product["category"] = data.category.strip()
    new_product["is_active"] = True

    products[product_id] = new_product

    return {
        "message": "Product added successfully",
        "product": {
            **new_product,
            "id": product_id
        }
    }


# Update a product.

@app.put("/products/{product_id}")
def update_product(
    product_id: str,
    data: ProductUpdate
):

    product = get_active_product(product_id)

    changes = data.model_dump(exclude_unset=True)

    if "name" in changes and changes["name"] is not None:

        changes["name"] = changes["name"].strip()

        if len(changes["name"]) < 2:
            raise HTTPException(
                status_code=400,
                detail="Product name must contain at least 2 characters"
            )

    if "category" in changes and changes["category"] is not None:
        changes["category"] = changes["category"].strip()

    if "unit" in changes and changes["unit"] is not None:
        changes["unit"] = changes["unit"].strip()

    if "category" in changes and not changes["category"]:
        raise HTTPException(
            status_code=400,
            detail="Category cannot be empty"
        )

    if "unit" in changes and not changes["unit"]:
        raise HTTPException(
            status_code=400,
            detail="Unit cannot be empty"
        )

    for key, value in changes.items():
        product[key] = value

    return {
        "message": "Product updated successfully",
        "product": {
            **product,
            "id": str(product_id)
        }
    }


# Soft-delete a product.

@app.delete("/products/{product_id}")
def delete_product(product_id: str):

    product = get_active_product(product_id)

    if product_id in cart:

        raise HTTPException(
            status_code=409,
            detail="Remove product from cart first"
        )

    product["is_active"] = False

    return {
        "message": "Product deleted successfully"
    }


# ==========================================
# SHOPPING CART
# ==========================================

# Add product to cart.

@app.post("/cart/items")
def add_to_cart(data: CartAdd):

    product = get_active_product(data.product_id)

    current_quantity = cart.get(
        data.product_id, {}
    ).get("quantity", 0)

    new_quantity = current_quantity + data.quantity

    if new_quantity > product["stock"]:

        raise HTTPException(
            status_code=400,
            detail=f"Only {product['stock']} units available"
        )

    cart[data.product_id] = {
        "name": product["name"],
        "price": product["price"],
        "quantity": new_quantity
    }

    return {
        "message": "Product added to cart",
        "cart": calculate_cart()
    }


# Display cart.

@app.get("/cart")
def get_cart():

    return calculate_cart()


# Update cart quantity.

@app.put("/cart/items/{product_id}")
def update_cart(
    product_id: str,
    data: CartUpdate
):

    product_id = str(product_id)

    if product_id not in cart:

        raise HTTPException(
            status_code=404,
            detail="Product not found in cart"
        )

    product = get_active_product(product_id)

    if data.quantity > product["stock"]:

        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    cart[product_id]["quantity"] = data.quantity

    return {
        "message": "Cart updated successfully",
        "cart": calculate_cart()
    }


# Remove cart item.

@app.delete("/cart/items/{product_id}")
def remove_from_cart(product_id: str):

    product_id = str(product_id)

    if product_id not in cart:

        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )

    removed = cart.pop(product_id)

    cart.pop("_coupon", None)

    return {
        "message": f"{removed['name']} removed",
        "cart": calculate_cart()
    }


# Clear cart.

@app.delete("/cart")
def clear_cart():

    cart.clear()

    return {
        "message": "Cart cleared successfully"
    }


# ==========================================
# COUPON MANAGEMENT
# ==========================================

@app.post("/cart/coupon")
def apply_coupon(data: CouponApply):

    code = data.code.strip().upper()

    if code not in coupons:

        raise HTTPException(
            status_code=404,
            detail="Invalid coupon code"
        )

    current_cart = calculate_cart()
    coupon = coupons[code]

    if current_cart["subtotal"] < coupon["minimum_order"]:

        raise HTTPException(
            status_code=400,
            detail=f"Minimum order is Rs. {coupon['minimum_order']}"
        )

    cart["_coupon"] = code

    return {
        "message": "Coupon applied successfully",
        "cart": calculate_cart()
    }


@app.delete("/cart/coupon")
def remove_coupon():

    cart.pop("_coupon", None)

    return {
        "message": "Coupon removed",
        "cart": calculate_cart()
    }


# ==========================================
# ORDER MANAGEMENT
# ==========================================

# Checkout and place order.

@app.post("/orders/checkout", status_code=201)
def checkout(data: CheckoutRequest):

    if not any(key != "_coupon" for key in cart):

        raise HTTPException(
            status_code=400,
            detail="Your cart is empty"
        )

    # Verify stock before placing order.

    for product_id, item in cart.items():

        if product_id == "_coupon":
            continue

        product = get_active_product(product_id)

        if item["quantity"] > product["stock"]:

            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product['name']}"
            )

    bill = calculate_cart()

    order_id = str(uuid4())

    order_items = [
        dict(item)
        for item in bill["items"]
    ]

    # Reduce stock.

    for product_id, item in cart.items():

        if product_id == "_coupon":
            continue

        products[product_id]["stock"] -= item["quantity"]

    order = {
        "order_id": order_id,
        "customer_name": data.customer_name,
        "phone": data.phone,
        "delivery_address": data.delivery_address,
        "items": order_items,
        "subtotal": bill["subtotal"],
        "discount": bill["discount"],
        "total": bill["total"],
        "status": "placed",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    orders[order_id] = order

    cart.clear()

    return {
        "message": "Order placed successfully",
        "order": order
    }


# Display all orders.

@app.get("/orders")
def get_orders():

    return list(orders.values())


# Get an individual order.

@app.get("/orders/{order_id}")
def get_order(order_id: str):

    if order_id not in orders:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return orders[order_id]


# Update order status.

@app.patch("/orders/{order_id}/status")
def update_order_status(
    order_id: str,
    status: str = Query(
        pattern="^(placed|confirmed|packed|out_for_delivery|delivered|cancelled)$"
    )
):

    if order_id not in orders:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    orders[order_id]["status"] = status

    return {
        "message": "Order status updated",
        "order": orders[order_id]
    }