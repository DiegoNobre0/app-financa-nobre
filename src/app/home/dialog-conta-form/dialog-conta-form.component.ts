import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Conta, ContaService } from '../conta.service'; // Nosso serviço
import { Observable } from 'rxjs';

// Interface para os dados injetados
export interface DialogData {
  tipoCadastro: 'INCOME' | 'EXPENSE';
  conta?: Conta;
}

@Component({
  selector: 'app-dialog-conta-form',
  templateUrl: './dialog-conta-form.component.html',
  styleUrls: ['./dialog-conta-form.component.scss']
})
export class DialogContaFormComponent implements OnInit {

  contaForm!: FormGroup;
  tipoCadastro: 'INCOME' | 'EXPENSE';
  tituloModal: string = '';
  isEditing: boolean = false;
  errorMessage: string | null = null;
  isLoading: boolean = false;
  // isOriginalmenteParcelado: boolean = false; // Não precisamos mais desta flag específica
  
  contaId: string | null = null; 

  constructor(
    private fb: FormBuilder,
    private contaService: ContaService,
    public dialogRef: MatDialogRef<DialogContaFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.tipoCadastro = data.tipoCadastro;
    
    if (data.conta) {
      this.isEditing = true;
      this.contaId = data.conta.id; 
      // this.isOriginalmenteParcelado = !!(data.conta.isParcelado && data.conta.idCompra); // Removido
      this.tituloModal = data.tipoCadastro === 'INCOME' ? 'Editar Receita' : 'Editar Despesa';
    } else {
      this.isEditing = false;
      this.tituloModal = data.tipoCadastro === 'INCOME' ? 'Adicionar Receita' : 'Adicionar Despesa';
    }
  }

  ngOnInit(): void {
    this.contaForm = this.fb.group({
      descricao: ['', [Validators.required]],
      valor: [null, [Validators.required, Validators.min(0.01)]],
      dataRegistro: [new Date(), [Validators.required]],
      categoria: ['Outros', [Validators.required]],
      pagamento: [true], 
      isParcelado: [false], 
      parcelasTotal: [{ value: null, disabled: true }] 
    });

    if (this.isEditing && this.data.conta) {
      // Preenche o formulário
      this.contaForm.patchValue(this.data.conta);
      
      // --- AJUSTE AQUI ---
      // 1. Removemos o IF que desabilitava campos para parcelas.
      // Agora, TODOS os campos são editáveis (exceto isParcelado/parcelasTotal)
      
      // Mantém a desabilitação SÓ para os controles de parcelamento GERAL
      this.contaForm.get('isParcelado')?.disable();
      this.contaForm.get('parcelasTotal')?.disable();

    } else {
      // Lógica do checkbox de parcelas (só para criação)
      this.contaForm.get('isParcelado')?.valueChanges.subscribe(isParcelado => {
        // ... (código para habilitar/desabilitar parcelasTotal)
      });
    }
  }

  // --- onSubmit AJUSTADO ---
  onSubmit(): void {
    if (this.contaForm.invalid) { return; }
    this.isLoading = true;
    this.errorMessage = null;

    const formValues = this.contaForm.getRawValue(); // Usa getRawValue para pegar campos desabilitados

    let servicoChamado: Observable<any>;

    if (this.isEditing && this.contaId) {
      // --- MODO EDIÇÃO (SIMPLIFICADO) ---
      // 2. Removemos o IF interno. SEMPRE chamamos updateConta.
      const payload = {
         descricao: formValues.descricao,
         valor: formValues.valor, // Campo agora habilitado
         dataRegistro: formValues.dataRegistro, // Campo agora habilitado
         categoria: formValues.categoria,
         pagamento: formValues.pagamento, // Campo agora habilitado
         tipoCadastro: this.tipoCadastro 
         // Não enviamos isParcelado ou parcelasTotal na edição individual
      };
      servicoChamado = this.contaService.updateConta(this.contaId, payload);
      
    } else {
      // --- MODO CRIAÇÃO (sem mudança) ---
      const payload: any = {
        descricao: formValues.descricao,
        valor: formValues.valor, 
        dataRegistro: formValues.dataRegistro,
        categoria: formValues.categoria,
        pagamento: formValues.pagamento,
        tipoCadastro: this.tipoCadastro,
        isParcelado: formValues.isParcelado,
        parcelasTotal: formValues.isParcelado ? formValues.parcelasTotal : 1
      };
      servicoChamado = this.contaService.createConta(payload);
    }

    // Executa o serviço escolhido
    servicoChamado.subscribe({
      next: (response : any) => {
        const successMessage = typeof response?.message === 'string' ? response.message : 'Operação realizada com sucesso!';
        alert(successMessage); 
        this.handleSuccess();
      },
      error: (err: any) => this.handleError(err)
    });
  }

  // Funções de helper (sem mudança)
  handleSuccess(): void {
    this.isLoading = false;
    this.dialogRef.close('success'); 
  }
  handleError(err: any): void {
    this.isLoading = false;
    this.errorMessage = 'Erro ao salvar. Tente novamente.';
    console.error(err);
  }
  onCancel(): void {
    this.dialogRef.close(); 
  }
}