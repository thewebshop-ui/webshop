const data = {
  products: [
    {
      id: "product_1",
      name: "Basic T-Shirt",
      description: "Unisex Baumwollshirt",
      isSustainable: true,
      price: { formatted: 19.99 },
      image: {
        url: "https://example.com/images/basic-tshirt.png"
      },
      categories: ["Damen", "Oberteile"],
      attributes: {
        "Materialien & Herstellung": {
          "Material": "100% Baumwolle",
          "Herkunft/Produktion": "Portugal"
        },
        "Zertifikate & Siegel": {
          "Zertifikate": "GOTS"
        }
      }
    }
  ]
};

export default data;
