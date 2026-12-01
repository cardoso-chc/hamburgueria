const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    nome: { type: String, required: true, trim: true },
    descricao: { type: String, required: true, trim: true },
    preco: { type: Number, required: true, min: 0 },
    categoria: {
      type: String,
      required: true,
      enum: ['Hambúrguer', 'Acompanhamento', 'Bebida', 'Sobremesa', 'Combo'],
    },
    imagem: { type: String, trim: true, default: '' },
    criadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
